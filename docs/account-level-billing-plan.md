# Plan: billing belongs to the Account, not the Workspace

Status: proposal (nothing implemented yet). Findings come from reading the code; I have not reproduced against a live database.

---

## Part 1 — Product view

### The mental model we want

| Concept | What it is | Who it belongs to |
|---|---|---|
| **Account** | The customer. One signup = one account. Holds the plan, subscription, AI credits, screening quota and the outreach sending cap. | One owner (the person who signed up) |
| **Workspace** | A folder for organising hiring: "Engineering hiring", "GTM hiring". Holds jobs, candidates, pipelines, careers page, members. | Exactly one account |

Rules the product should guarantee:

1. **One account → many workspaces.** Creating a workspace is free and never touches billing.
2. **One plan, one subscription, one credit pool per account.** Every workspace under it sees the same plan and the same balance. Spending in workspace A lowers the balance shown in workspace B.
3. **Credits refill once per billing period per account**, never per workspace.
4. **A new workspace is never paywalled** if the account is already subscribed, and never offers a second checkout.
5. **Access stays per workspace** (membership + role). Being invited into someone's workspace gives you their workspace, not their billing, and does not make *their* account the home of workspaces *you* create.

### What the bug does to a customer today

`workspaceService.create` ([workspace.service.ts:85-103](../web/server/services/workspace.service.ts)) creates a **brand-new Account** on every call, with plan `FREE`, 0 credits and no subscription. So for a subscribed customer, creating a second workspace gives them:

- a workspace that hits the "subscription required" paywall (guard `subscription` reads the *account*),
- a pricing page asking them to subscribe again, with an empty credit balance,
- if they do subscribe again: a **second subscription, second Dodo customer and a second 250/500 credit grant**. That is the "credits refreshed per workspace" you saw, and it is also double billing.

So the real-world symptom is "you pay (and get credits) per workspace". One root cause: account creation is welded to workspace creation.

### Decisions I assumed (shout if any are wrong)

| # | Decision | Why |
|---|---|---|
| D1 | A user has **one account** (the one they own). New workspaces attach to it. | Matches "one signup, one account". |
| D2 | **Only the account owner can create workspaces under it.** An invitee with no account of their own who creates a workspace gets their own new account (they are a new customer). | Stops an invited recruiter from spawning workspaces on someone else's subscription, and stops the inviter's account from becoming theirs. |
| D3 | **No workspace count limit per plan** for now. | You said multiple workspaces are fine. Easy to add later as a plan limit. |
| D4 | **Billing actions (checkout, top-up, portal) are for the account owner.** | Today any workspace `owner` can; with shared billing that widens the blast radius. |
| D5 | **Existing customers who already created several workspaces are consolidated** into one account. If more than one of their accounts is on a paid subscription, we do **not** auto-merge — support handles it (cancel and refund the duplicate). | Merging two live Dodo subscriptions programmatically is risky. A dry run tells us how many cases exist; I expect zero or very few. |
| D6 | Unused **purchased** credits on a merged-away account are **added** to the surviving account; unused monthly **allowance** on it is dropped. | Purchased credits are paid for and never expire; the allowance is per-period and the duplicate shouldn't have had one. |

---

## Part 2 — Where the code is wrong today

The account tier already exists and the *spending* paths are already account-scoped (`creditsService.charge(accountId, …)`, `ensureForWorkspace`). What is wrong is **how accounts and workspaces get linked**, plus a few places still assuming 1:1.

| # | Location | Problem | Severity |
|---|---|---|---|
| 1 | [workspace.service.ts:85-103](../web/server/services/workspace.service.ts) | `create()` always makes a new Account; hardcodes workspace `plan: 'FREE'`. **Root cause.** | P0 |
| 2 | [account.repository.ts:39-130](../web/server/repositories/account.repository.ts) `ensureForWorkspace` | Self-heal for an unlinked workspace creates a fresh account (and reuses by `clerkOrgId`). Would recreate the bug for any workspace missing `accountId`. | P0 |
| 3 | Existing prod data | Users who already made N workspaces have N accounts. Fixing code alone does not repair them. | P0 |
| 4 | [outreach-daily-usage.model.ts](../web/server/models/outreach-daily-usage.model.ts), [sourcing.repository.ts:295-325](../web/server/repositories/sourcing.repository.ts), [send-sourcing-campaign.ts:82](../web/server/queue/handlers/send-sourcing-campaign.ts) | Daily outreach cap is **per workspace** but the plan cap is per account. N workspaces = N× the cap, which defeats the sender-reputation guard. | P1 |
| 5 | [clerk-sync.service.ts:187](../web/server/services/clerk-sync.service.ts) | Removing a user from *one* workspace deletes their `AccountMember`, even if they remain in the account's other workspaces. | P1 |
| 6 | [clerk-sync.service.ts:72](../web/server/services/clerk-sync.service.ts), [account.model.ts](../web/server/models/account.model.ts) `clerkOrgId` | Account has a unique 1:1 link to a Clerk org; with many workspaces (each possibly its own org) that is wrong. | P1 |
| 7 | [workspace.service.ts:346 acceptInvite](../web/server/services/workspace.service.ts) | Accepting an invite creates a `WorkspaceMember` but no `AccountMember`; inconsistent with the Clerk path. | P2 |
| 8 | [billing routes](../web/app/api/v1/workspaces/%5BworkspaceId%5D/billing) | Checkout/portal gated on *workspace* `owner`, not *account* owner. | P1 |
| 9 | UI | Nothing tells the user the plan/credits are shared; New-workspace dialog gives no hint. | P2 |
| 10 | Scripts: [backfill-accounts.ts](../web/scripts/backfill-accounts.ts), [grant-plan.ts](../web/scripts/grant-plan.ts) | Both provision a 1:1 account per workspace. Must follow the new rule. | P1 |

Already correct and **not** to be touched: `creditsService` (all methods are keyed by `accountId`), `credit_transactions`, `billingService` webhook handling, `setPlanForAccount` (fans the plan out to every workspace of an account), Dodo checkout metadata (`accountId`).

---

## Part 3 — Engineering plan

Ship in three PRs so the bleeding stops first, data is repaired second, and hardening comes last.

### PR 1 — Stop creating accounts per workspace (P0)

**1a. New repository primitive** — `accountRepository.findOrCreateForOwner(userId, name)`
- Look up the account where `ownerUserId = userId` (oldest first, deterministic).
- If none, create one. Make it race-safe: two quick submits of onboarding must not yield two accounts. Use `findOneAndUpdate({ ownerUserId }, { $setOnInsert: {...} }, { upsert: true, new: true })`. This is only fully safe with a unique index on `ownerUserId`; that index is added in PR 3 once data is consolidated (building it earlier fails on existing duplicates). Until then, add a post-create re-read: if more than one account exists for the owner, keep the oldest and delete the freshly created empty one.
- Always ensure `AccountMember(owner)` exists (idempotent upsert, already available).

**1b. `workspaceService.create`**
```ts
const account = await accountRepository.findOrCreateForOwner(userId, input.name);
const ws = await workspaceRepository.create({
  name, slug, logoUrl,
  createdBy: userId,
  accountId: account._id,
  plan: account.plan,          // was hardcoded 'FREE' — mirror the account
});
```
Remove the unconditional `accountRepository.create`. The account `name` is only set on first creation; do not rename on later workspaces.

Per D2, add an explicit check in `create`: if the caller is a member of other workspaces but owns no account, that is fine (they get their own account); if they own an account, attach to it. No permission error is needed because "the owner's account" is by construction the caller's own account.

**1c. `ensureForWorkspace` self-heal**
- For an unlinked workspace, first look for the workspace creator's owned account (`ws.createdBy`) and link to it.
- Only if the creator owns nothing, create an account.
- Drop the `clerkOrgId`-based reuse branch (see item 6) and the `clerkOrgId` copy onto the new account.
- Keep the atomic claim (`findOneAndUpdate({_id, accountId: null})`) and the cleanup-on-lost-race logic.

**1d. UI copy (small)**
- `create-workspace-dialog.tsx`: helper text "Shares your plan and AI credits."
- Pricing/billing page (`credit-usage-card`, `current-plan-card`): label the balance "Shared across all your workspaces".
- `workspace-switcher.tsx`: no change needed (plan badge already reads the denormalized plan, which now matches the account).

**1e. Tests** (`web/test/integration/`)
- `workspace-account.test.ts` (new):
  - second workspace by the same user has the **same `accountId`** and `AccountModel.countDocuments({ownerUserId})` is 1.
  - activate a subscription on workspace A; workspace B is immediately allowed through the `subscription` guard with no checkout.
  - charge credits via workspace A; `GET …/credits` through workspace B shows the reduced balance.
  - checkout from workspace B passes the same `accountId` to the billing provider; a webhook for it updates `plan` on **both** workspaces.
  - an invitee (member only, owns no account) who creates a workspace gets a **new** account, not the inviter's.
  - concurrent `create` calls (`Promise.all` of two) leave exactly one account.
- Update `billing.test.ts` self-heal tests (lines ~183-221): the clerk-org reuse test is replaced by "unlinked workspace links to its creator's existing account".
- Existing helpers (`activateSubscription`) keep working: they resolve the account via the workspace.

**Acceptance:** creating workspaces never inserts into `accounts` after the first; all existing credit/billing tests green.

### PR 2 — Repair existing data (P0)

Implemented as `web/server/migrations/consolidate-accounts.ts`, run with `npm run consolidate:accounts` (dry run by default; `-- --apply` writes). Idempotent; logs a report. Groups non-merged accounts by `ownerUserId`; for each user with more than one:

1. **Pick the survivor**: the one account with *live* billing (a subscription that exists and is not none/cancelled/expired/failed); otherwise the oldest account.
2. **Safety stop (D5):** more than one live subscription → skip the group and report it for manual handling. Nothing is touched.
3. For each other ("loser") account, in an order that makes a crashed run resumable by simply re-running:
   - move its workspaces to the survivor and set their `plan` to the survivor's;
   - union `AccountMember`s into the survivor (higher role wins), delete the loser's;
   - re-point its `credit_transactions` and `billing_events` to the survivor (a late refund of a pre-merge charge lands on the survivor);
   - add its purchased credits to the survivor with a guarded `$inc` that also records the loser in `survivor.mergedFromAccountIds` (so a re-run never adds them twice), plus a `MERGE` ledger row;
   - finally zero the loser and tombstone it (`mergedIntoAccountId`). Tombstones are kept, not deleted, so late webhooks can be redirected.
4. **Late webhooks** for a tombstoned account: a credit-pack payment always goes to the survivor; a subscription event goes to the survivor only if the survivor has no live subscription of its own (or it is the same one). Otherwise it is recorded and ignored, so a late `expired` for a dead duplicate can't downgrade the survivor.
5. Output: owners scanned, merged, skipped, accounts merged, workspaces moved, purchased credits moved.

Run order in prod: dry run → review the skipped list → `--apply` → spot check a couple of users in the UI (plan, balance, workspaces all agree).

Also update `backfill-accounts.ts` and `grant-plan.ts` so a workspace without an account links to its creator's account instead of creating a 1:1 one (both now go through `ensureForWorkspace`). `seed.ts` is fine.

**Acceptance:** after the run, `accounts` per `ownerUserId` is 1 (except skipped groups); every workspace's `plan` equals its account's `plan`.

### PR 3 — Make it hard to regress (P1/P2)

1. **Unique index on `Account.ownerUserId`**, partial on `mergedIntoAccountId: null` so tombstones are exempt (`ownerUserId_live_unique`). `findOrCreateForOwner` and the self-heal catch E11000 and return the winner; the post-insert dedupe stays for environments where `db:indexes` hasn't run yet. **Build it only after `consolidate:accounts` has run and every skipped owner has been resolved by hand**, or `npm run db:indexes` fails on the remaining duplicates.
2. **Outreach cap per account:** `OutreachDailyUsage` is keyed `(accountId, day)` (partial unique on `accountId` being set, so pre-move rows don't block the build; they expire within 3 days). Rows still carry the opening `workspaceId`, so the legacy `(workspaceId, day)` unique index can't reject anything before `db:indexes` drops it.
3. **Clerk sync:** membership deletion removes the `AccountMember` only if the user has no remaining `WorkspaceMember` in the account's workspaces (never the account owner). The Clerk org is no longer mirrored onto `Account.clerkOrgId` (the field and its index stay readable for now).
4. **Invites and removals:** accepting an invite adds an `AccountMember` (existing role untouched); removing a member in-app applies the same last-workspace rule as Clerk.
5. **Billing authority (D4):** an `'accountOwner'` guard (`Account.ownerUserId === caller`) runs after the existing role guard on `checkout`, `credits/checkout` and `portal` (keeping the role guard satisfies the route-parity contract). `WorkspaceDto.isAccountOwner` drives the UI: plan picker, top-up card, "Manage billing", the out-of-credits modal and the subscription gate.
6. **Docs:** the Account/Workspace model is in [architecture.md](architecture.md). `Workspace.billing` stays: the self-heal still seeds new accounts from it.

---

## Risks and how we handle them

| Risk | Mitigation |
|---|---|
| Two paid subscriptions already exist for one person | Dry run surfaces them; never auto-merged (D5); support cancels/refunds the extra. |
| Double-submit creates two accounts during PR 1 window | Post-create re-read dedupe in `findOrCreateForOwner`; unique index in PR 3. |
| Migration crashes midway | Every step is idempotent (ledger idempotency key, `updateMany` by `accountId`, upserts); re-run is safe. |
| Customer notices a balance change | Purchased credits are added, never removed; the only thing dropped is a duplicate FREE account's zero allowance. |
| Vercel deploy order | PR 1 is safe on its own and can ship first. PR 2 runs against prod after PR 1 is live (so no new duplicates appear while merging). PR 3's index waits for PR 2. |

## Out of scope / later
- A per-plan workspace limit (D3) if we ever want one.
- Transferring account ownership.
- An account settings page (rename the account, list workspaces, see who owns billing).

## Rough effort
PR 1: ~half a day including tests. PR 2: ~half a day plus a careful dry-run review. PR 3: ~1 day.
