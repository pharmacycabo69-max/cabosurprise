# Cabo Surprise

Landing pages for cabosurprise.com (Google Ads / Meta Ads). Next.js 15, TypeScript, Tailwind, framer-motion. No backend.

```bash
npm install
cp .env.example .env.local   # tracking IDs
npm run dev
```

## Pages
`/` · `/proposals/` · `/birthday/` · `/bachelorette/` · `/honeymoon/` · `/packages/` · `/privacy/` · `/terms/` (`/legal/` redirects to `/terms/`)

## Where to edit
- Phone, email, Instagram, packages and prices, FAQ, deposit/cancellation numbers: `src/config/site.ts`
- Service landing copy, galleries and WhatsApp messages: `src/config/services.ts`
- Photos: `public/photos/` (see its README)

## Home page planner
Visitors pick an occasion and a group size and see what fits, with the price for that group. The order of the results is `occasionChoices` in `src/config/catalog.ts`; prices come from `site.ts`.
Ads can open it already filled in: `/?for=proposal`, `anniversary`, `bachelorette`, `birthday`, `honeymoon`, `wedding` or `fun`.

## Tracking
Set in `.env.local` / Vercel: `NEXT_PUBLIC_GOOGLE_ADS_ID` (AW-…), `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL`, `NEXT_PUBLIC_META_PIXEL_ID`.
Events: `whatsapp_click` (+ Meta `Contact` and the Google Ads conversion), `instagram_click`, `package_click`, `planner_occasion`, `quote_open`, `deposit_click`. UTMs are appended to the WhatsApp text.

Google Ads conversion snippet (already wired; this is what it sends):
```js
gtag('event', 'conversion', { send_to: 'AW-XXXXXXXXXX/CONVERSION_LABEL' });
```

## Domain
Canonical host is `https://www.cabosurprise.com`. The app 301-redirects `cabosurprise.com` to `www`; also set the apex-to-www redirect in Vercel Domains.

## Payments (Stripe Checkout, direct payment)
Same model as RMC, CMC, Walk-In, CVU and PharmacyDoctors:
- Experiences, packages, proposals and cabin stays are **paid 100% when booking**, with an optional tip (0/10/15/20%/other, 15% preselected) as a separate Stripe line. The ranch wedding reception (`depositPercent: 50` on the package) and the `/quote/` venue calculator (40%) keep a deposit.
- `/api/checkout/` and `/api/venue-checkout/` first **email the full booking to `NOTIFY_EMAIL`** with a reference `CS-YYMMDD-XXXXXX`. If Resend does not accept it, nothing is charged.
- Stripe only receives the reference, the service, date, guest count and amounts: **never the customer's name, phone or hotel**.
- Every Pay button shows the refund promise and who charges (`merchantNotice` in `src/config/site.ts`: trade name and the Rancho McCoy address, no personal or tax data). WhatsApp is always the second option.
- Amounts are always computed on the server. `/deposit/success/` confirms the payment and fires Meta `Purchase` and Google `purchase`.

Env vars (Vercel): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `NOTIFY_FROM`, `NOTIFY_EMAIL` (+ `MXN_PER_USD` for `/quote/`). Use `sk_test_…` first; test card 4242 4242 4242 4242. Tests: `npm test`.

## Ranch quote calculator (`/quote/`)
Pricing, fee (4%) and deposit (40%) live in `src/lib/quote.ts`. The deposit is charged in USD at `MXN_PER_USD` (set it in Vercel; without it the page still quotes in pesos and hides the Pay button). `/api/venue-checkout/` recomputes the quote server-side.

### Stripe webhook
In Stripe > Developers > Webhooks add the endpoint `https://www.cabosurprise.com/api/stripe/webhook/` (use `www` and keep the trailing slash: Stripe does not follow redirects) with events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` and `charge.refunded`. Put its signing secret in `STRIPE_WEBHOOK_SECRET`. The Stripe account is shared with other businesses, so the webhook only acts on sessions tagged `site=cabosurprise` (or, for older sessions, returning to cabosurprise.com) and ignores the rest. Handlers live in `src/lib/deposits.ts`.

### Email (Resend)
Before charging, the booking is emailed to `NOTIFY_EMAIL`. When Stripe confirms the payment, `onDepositPaid` (`src/lib/deposits.ts`) emails you and the customer; failed payments and refunds email you. Set `RESEND_API_KEY`, `NOTIFY_FROM` (an address on a domain verified in Resend) and `NOTIFY_EMAIL` in Vercel. Without `RESEND_API_KEY` online payment is switched off.

### FAQ → WhatsApp widget
`public/faqbot.v1.js` is built from the shared template in `business-core-ai/components/faq-whatsapp-widget` (`node build.mjs cabosurprise`). It is loaded by `src/components/FaqBot.tsx`, sends no data anywhere and is hidden on `/deposit/`. When you change its content, rebuild it under a new file name (`faqbot.v2.js`) and update the component.
