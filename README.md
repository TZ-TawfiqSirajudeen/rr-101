# boAt Lifestyle rebuild (Reverse.Rebuilt.101)

A rebuild of https://www.boat-lifestyle.com/ in **Next.js 16 (App Router, TypeScript, Tailwind v4)** with **Supabase** (Auth + Postgres with RLS).

## Six required features
1. **Product discovery and listing**: home rows, category tiles, `/collections/[handle]`, 500 real boAt products from the public Shopify `products.json`.
2. **Search, filter, sort**: URL-driven filters (price band, rating, discount, availability), 8 sort options, `/search?q=`.
3. **Product details and variants**: colour variants swap image and price, quantity, delivery check, offers, specs, reviews summary.
4. **Cart**: slide-out drawer and `/cart` page, coupon codes, totals, persists across reloads.
5. **Auth and profile**: Supabase Auth (email and password), protected `/account` and `/checkout`.
6. **Wishlist**: heart on cards and product page, `/wishlist` page.

## Innovation: multilingual shopping assistant
The search box understands Tanglish, Hinglish, Manglish, Tenglish, Kanglish and English sentences (budget, product type, use-case) and recommends real products, replying in the same language style, with optional voice. Honest note: it is **rule-based and runs offline** (no AI API, no API key).

## What is mocked
Payments (checkout takes no payment), delivery dates, stock, and ratings and review counts (not in the public product feed, so generated deterministically).

## Run
```bash
npm install
cp .env.example .env.local   # fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```
Optional: run `supabase/schema.sql` in the Supabase SQL editor to enable synced cart, wishlist, profiles and orders. The app works without it (localStorage fallback).

Catalog refresh: `node scripts/build-catalog.mjs` (reads the saved Shopify JSON pages).
