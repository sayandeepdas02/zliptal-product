# Local development

## Prerequisites
- Node ≥ 20, npm ≥ 9
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI in `MONGODB_URI`

## First run
```bash
npm install
cp .env.example .env        # defaults work for local development with mock providers
npm run db:seed             # optional demo data
npm run dev                 # Next.js on http://localhost:3000 (UI and API)
```
Open http://localhost:3000. Locally, with `AUTH_ALLOW_TEST_TOKENS=true`, the API accepts signed dev tokens from `POST /api/v1/auth/test-token`. Test tokens are never accepted when `NODE_ENV=production`.

There is one process. Background jobs run right after the request that enqueued them; locally you can also trigger a pass by hand:
```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/internal/queue/drain
```

## Providers
With no keys, realistic mocks are used (AI returns believable results, email goes to an in-memory outbox, storage writes to `web/.storage`, uploads use a local mock of the presigned URL). Set keys in `.env` to switch a provider to the real service.

## Scripts (run from the repo root)
```bash
npm run dev            # next dev
npm run build          # next build
npm run typecheck
npm run test           # Vitest against a real local MongoDB (zliptal_test)
npm run db:indexes     # build all MongoDB indexes (required in production, where autoIndex is off)
npm run db:seed        # seed demo data (dev only)
npm run smoke:local --workspace @zliptal/web   # end-to-end flow against a running `npm run dev`
```

## Tests
`web/test` holds unit tests and integration tests. The integration tests call the real route handlers through `test/helpers/app.ts` (a request listener built from `app/**/route.ts`), so `supertest` works as usual. `route-parity.test.ts` checks every endpoint of the retired Express API still exists with the same guards.

## Troubleshooting
- **401 locally:** keep `AUTH_ALLOW_TEST_TOKENS=true` and run `next dev` (not `next start`, which forces production mode).
- **Jobs not running:** check the server log for `queue drain pass`; call the drain endpoint as above.
- **MissingSchemaError:** a model is not listed in `web/server/models/index.ts`.
