# Crowns of Light · Teejan Al Nour

[Public development review](https://crowns-of-light-review-7c41.ahmadbachir-c.workers.dev)

This is a static interaction prototype. All roles are open to anyone. Use fictional information and sample documents only. There are no real accounts, backend, email, Stripe payments or shared records. Changes including small attachments stay in localStorage on the same browser and origin until reset. The reset arrow clears the demo. Do not use this preview to operate classes.

## Try it
1. Register a fictional child in A. Open the family portal, switch siblings and inspect previous lessons.
2. In Teacher, select A, mark attendance, edit a lesson, save a draft and publish it. Switch back to Family to verify the result. Browser text-to-speech depends on available voices.
3. Join the waitlist for C. In Admin raise capacity, save, admit the waiting student and revisit Family.
4. Try the language controls and mobile layouts. Teacher-entered text stays in its original language.

## Local development
Use Node 24. Run `npm ci`, then `npm run dev`. Run `npm run build` and `node review.mjs` for the browser smoke test. Tests use Edge on Windows and Playwright Chromium elsewhere. Install that browser if needed. The test writes four review screenshots one directory above the checkout. The Cloudflare configuration targets the review Worker only. No deployment is triggered by git.

## Before production
Replace demo storage and role switching with server-side authentication, authorization per family and class, private material storage, audited attendance, concurrency-safe enrollment and reviewed privacy controls. Confirm course data, costs, exact age rules and copy with the school. The photograph is AI-generated. Never turn the mock role selector into an authorization boundary.
