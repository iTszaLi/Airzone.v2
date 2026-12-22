# Measurement plan

Nothing is tracked today and no cookies are set. `src/scripts/track.ts` already announces WhatsApp, email, phone and form actions inside the page without sending them anywhere.

1. After launch: verify the domain in Google Search Console and Bing Webmaster Tools; submit the sitemap.
2. If analytics is wanted, choose a tool, have the lawyer approve the privacy wording, add consent, then connect `track.ts` and allow the tool's address in `tests/vercel-config.mjs`.
3. Never send names, phone numbers or message text to analytics.

**Monthly report:** impressions, clicks and average position by page and language (Search Console); WhatsApp, email and call actions by page; enquiries won, counted by the sales teams; speed and errors; the AI question check; three actions for next month. Leave a figure blank when it was not measured.
