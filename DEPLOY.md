# Deployment Guide

## Before you start — 3 services to configure

### 1. Supabase (database + photo storage)

1. Go to [supabase.com](https://supabase.com) → New project → wait for it to spin up
2. **Dashboard > SQL Editor** → paste and run `SUPABASE_SETUP.sql`
3. **Dashboard > Storage > New bucket**
   - Name: `customer-photos`
   - Public: **ON** (toggle it on)
4. **Dashboard > Settings > API** → copy:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`

---

### 2. Stripe (payment collection)

1. Go to [stripe.com](https://stripe.com) → Dashboard
2. **Products > Add product**
   - Name: "Measurement Visit Fee"
   - Price: $49 (or whatever the client wants)
   - One time payment
3. **Payment Links > Create link** → select the product
4. **Advanced options > After payment** → set redirect URL to:
   ```
   https://YOUR-VERCEL-DOMAIN.vercel.app/?success=true
   ```
   (update this after you deploy to Vercel)
5. Copy the Payment Link URL (looks like `https://buy.stripe.com/abc123`) → `VITE_STRIPE_PAYMENT_LINK`

---

### 3. Calendly

1. Go to [calendly.com](https://calendly.com) → sign in
2. Create a new event type: "Measurement Visit" (30–60 min)
3. Copy the event URL (looks like `https://calendly.com/yourname/measurement-visit`) → `VITE_CALENDLY_URL`

---

## Deploy to Vercel

1. Push the project to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → import the repo
3. **Environment Variables** — add all 4 vars from `.env.example`:
   ```
   VITE_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY
   VITE_STRIPE_PAYMENT_LINK
   VITE_CALENDLY_URL
   ```
4. Deploy → get your `.vercel.app` URL
5. Go back to Stripe → update Payment Link redirect URL with your real domain
6. Test the full flow with Stripe test mode first

---

## Testing checklist

- [ ] Fill form, submit → check Supabase `submissions` table has new row
- [ ] Upload photos → check Supabase Storage `customer-photos` bucket
- [ ] Click Pay → lands on Stripe Payment Link page
- [ ] Complete Stripe test payment (card: 4242 4242 4242 4242, any future date, any CVC)
- [ ] Redirects back to app with `?success=true` → confirmation screen shows
- [ ] Calendly embed loads and shows available times

## Handover — what the client needs to know

- **View submissions**: Supabase Dashboard > Table Editor > submissions
- **View photos**: Supabase Dashboard > Storage > customer-photos
- **View payments**: Stripe Dashboard > Payments
- **Change the measurement fee**: Stripe Dashboard > Products > edit price (create a new Payment Link after changing)
- **Change the pricing formula**: `src/lib/pricing.ts` — clearly commented
- **Change Calendly link**: Update `VITE_CALENDLY_URL` in Vercel Environment Variables → redeploy
