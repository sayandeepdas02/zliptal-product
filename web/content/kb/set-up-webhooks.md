---
title: Set up webhooks
description: Add an endpoint, choose events, copy your signing secret and check deliveries from Settings.
category: Integrations
order: 3
updated: '2026-11-29'
keywords: [webhooks, endpoint, signing secret, deliveries]
takeaways:
  - Admins manage webhooks under Settings, then Webhooks. Included on Pro and Max.
  - Your signing secret is shown once when you create the endpoint.
  - Endpoints switch off after 25 failed deliveries in a row.
---

## Add an endpoint

1. Open **Settings**, then **Webhooks**, and choose **Add endpoint**.
2. Enter your HTTPS URL and an optional description.
3. Choose the events you want, grouped by jobs, applications, candidates, offers and more.
4. Choose **Add endpoint**.

Zliptal then shows your **signing secret**. Copy it now. It is shown only once. Use it to [verify the signature](/knowledge-base/verify-webhook-signatures) on each delivery.

## Test it

Choose **Send test** on an endpoint to send a `webhook.test` event. The result appears right away, and the attempt is added to the delivery log.

## Check deliveries

Choose **Deliveries** to see recent attempts with the event, HTTP status and any error. Logs are kept for 30 days. If we retry an event, every attempt carries the same `X-Zliptal-Delivery` id, so you can ignore repeats.

## Pause, edit or remove

- Use the switch to turn an endpoint on or off.
- **Edit** changes the URL, description or events.
- **Delete** stops events and removes the endpoint.

## Rotate the secret

Choose **Rotate secret** and confirm. The old secret stops working immediately, so update your receiver straight away. The new secret is shown once.

## Automatic switch-off

If 25 deliveries in a row fail, the endpoint is switched off and marked as such. Fix your receiver, then turn it back on. The failure count resets.

## Frequently asked questions

### Who can manage webhooks?

Workspace admins and owners.

### Can I see my secret again later?

No. Only the last four characters are shown. If you lose it, rotate the secret.
