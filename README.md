# boAt Lifestyle rebuild (Reverse.Rebuilt.101)

A rebuild of https://www.boat-lifestyle.com/ in **Next.js 16 (App Router, TypeScript, Tailwind v4)** with **Supabase** (Auth + Postgres with RLS).

## Architecture
Next.js 16 (server components and two route handlers) on Vercel, Supabase Auth and Postgres with row level security, and a 500-product boAt catalog baked into the build from the public Shopify `products.json`. Guests keep cart, wishlist, coupon and orders in `localStorage`; signed-in users sync them to Supabase. The assistant is rules-first (offline, in the browser) with an optional server-side AI route.

<img src="docs/architecture.svg" alt="System architecture diagram" width="100%">

- Full write-up with page map, data flow, assistant flow, ER diagram and security layers: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Slide-ready diagram: [docs/architecture.svg](docs/architecture.svg)

## Six required features
1. **Product discovery and listing**: home rows, category tiles, `/collections/[handle]`, 500 real boAt products from the public Shopify `products.json`.
2. **Search, filter, sort**: URL-driven filters (price band, rating, discount, availability), 8 sort options, `/search?q=`.
3. **Product details and variants**: colour variants swap image and price, quantity, delivery check, offers, specs, reviews summary.
4. **Cart**: slide-out drawer and `/cart` page, coupon codes, totals, persists across reloads.
5. **Auth and profile**: Supabase Auth (email and password), protected `/account` and `/checkout`.
6. **Wishlist**: heart on cards and product page, `/wishlist` page.

## Innovation: multilingual "ask anything" assistant
The header search understands Tanglish, Hinglish, Manglish, Tenglish, Kanglish, English and native script (from voice). It answers five kinds of question:
1. **Shopping sentences**: budget, product, use-case, date ("bro enakitta 1500 iruku, gym ku earbuds venum"): chips, a reply in the same language style, 3 picks with a "why" line, link to the filtered collection.
2. **Store help**: warranty, returns, delivery, EMI, coupons, order tracking, GST, support, gifting. Answers use only what the boAt site shows.
3. **Compare**: "airdopes 141 vs airdopes 161" shows a side-by-side table.
4. **Product look-up**: "airdopes 141 price".
5. **Anything else**: a short help card; plain words ("earbuds") still run a normal search.

Optional voice input (Chrome/Edge: English, Tamil, Hindi, Telugu, Kannada, Malayalam) and spoken replies.
Honest note: it is **rules-first and hybrid**. The rule engine runs offline in the browser (no key needed) and answers everything above. The floating robot chat can also call an **optional server-side AI route** (`/api/assistant`, Anthropic Messages API) for questions the rules cannot answer, or when you press the Ask AI button. The key lives only in the server env var `BOAT_AI_KEY`; without it the route answers 503 and the chat uses the rules. The AI is given real catalog candidates and its product picks are validated against the catalog; the route is rate limited per IP. The header search uses the rules only. Recommendations only ever come from products in the catalog. Manglish, Tenglish and Kanglish replies have not been reviewed by native speakers. Run the checks with `node scripts/assistant-test.mjs`.

## What is mocked
Payments (checkout takes no payment), delivery dates, stock, and ratings and review counts (not in the public product feed, so generated deterministically).

## Run
```bash
npm install
cp .env.example .env.local   # fill the variables below
npm run dev
```

Environment variables (names only, never commit values):

| Name | Required | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | yes | Supabase publishable (anon) key, public by design |
| `BOAT_AI_KEY` | optional | Anthropic API key, **server only**, never commit, never prefix with `NEXT_PUBLIC_` |
| `BOAT_AI_MODEL` | optional | Model id for the AI route (default `claude-haiku-5-5`) |

Run `supabase/schema.sql` in the Supabase SQL editor (tables, RLS policies, signup trigger and the grants for signed-in users) to enable synced profile, cart, wishlist and orders. Without it the app falls back to localStorage. In Supabase, switch off Authentication > Providers > Email > Confirm email for instant signup in the demo.

Catalog refresh: `node scripts/build-catalog.mjs` (reads the saved Shopify JSON pages).
