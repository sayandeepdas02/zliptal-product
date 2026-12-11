---
title: Verify webhook signatures
description: Check the HMAC signature on each webhook so you only act on events that really came from Zliptal.
category: Integrations
order: 2
updated: '2026-11-29'
keywords: [webhooks, hmac signature, webhook events]
takeaways:
  - Admins add webhook endpoints under Settings, then Webhooks. Included on Pro and Max.
  - Each request carries an X-Zliptal-Signature header, an HMAC SHA-256 of the raw body.
  - Always verify the signature before trusting the payload.
---

## What you receive

Each delivery is a JSON POST with these headers:

- `X-Zliptal-Signature`: `sha256=` followed by the hex signature
- `X-Zliptal-Event`: the event type, such as `candidate.hired`
- `X-Zliptal-Delivery`: a unique id for the delivery

The body is an envelope with `id`, `type`, `apiVersion`, `createdAt` and `data`. A test event has the type `webhook.test`.

## Verify the signature

Compute an HMAC SHA-256 of the **raw request body** using your endpoint's secret and compare it with the header, using a constant-time comparison.

```js
import crypto from 'node:crypto';

function isValid(rawBody, header, secret) {
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(header ?? '');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
```

Use the raw body exactly as received. Parsing and re-serialising it changes the bytes and breaks the check.

## Events

Events cover jobs, applications, screening, candidates, offers and sourcing. See the [integrations page](/integrations) for the full list.

## Frequently asked questions

### Where do I add an endpoint?

See [Set up webhooks](/knowledge-base/set-up-webhooks). Your signing secret is shown there when you create the endpoint.
