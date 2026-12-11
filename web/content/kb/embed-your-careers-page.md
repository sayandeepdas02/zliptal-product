---
title: Embed your careers page on your own website
description: Show your live job board inside your own website with a single iframe that updates itself.
category: Careers
order: 2
updated: '2026-11-29'
keywords: [embed careers page, iframe job board]
takeaways:
  - Add an iframe that points to your embed link, /your-link/careers/embed.
  - The board updates as you publish or close jobs, so you never edit your site again.
  - Claim your careers link first.
---

## Add the iframe

Paste this where you want the board to appear, replacing `your-link` with the link you claimed in [your careers page setup](/knowledge-base/claim-your-careers-page):

```html
<iframe
  src="https://YOUR-DOMAIN/your-link/careers/embed"
  title="Open jobs"
  style="width:100%;height:800px;border:0"
></iframe>
```

Use the domain you reach Zliptal on in place of `YOUR-DOMAIN`.

## Good to know

- The embedded board is for your visitors only. Search engines index your hosted careers page instead.
- Adjust the height to fit your layout.

## Frequently asked questions

### Do I need to update the embed when I add a job?

No. The board reads your current jobs each time it loads.
