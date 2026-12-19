# Architecture plan (superseded)

This was the original pre-build plan. It assumed Next.js 15, middleware, products stored in Postgres and a 60-minute build. The product as built differs, so the plan is retired.

**See [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) for the as-built architecture** (diagrams, data flow, security) and [docs/architecture.svg](../docs/architecture.svg) for the slide diagram.

Main differences from this plan: the catalog is a 500-product JSON snapshot baked into the build (not a database table); Next.js 16 with `proxy.ts` instead of middleware; the assistant is rules-first with an optional server-side AI route; Supabase holds only profiles, wishlist, cart_items and orders.

---

# 3-minute jury script (matches what was built)

1. **What we got (15 s):** "We got boAt Lifestyle, an Indian audio and wearables brand, and rebuilt its store: listing, search and filters, product variants, cart, login and profile, and wishlist."
2. **Architecture (60 s):** "It is Next.js 16 with TypeScript and Tailwind, deployed on Vercel. The catalog is 500 real boAt products from their public Shopify product feed, saved once and baked into the build, so pages are fast and there is no runtime dependency on boAt. Server components render the pages; filters live in the URL so every view is shareable. Accounts use Supabase Auth with email and password. Guests keep cart, wishlist and coupon in the browser; when they sign in, those merge into Supabase tables for profile, wishlist, cart and orders."
3. **Security (30 s):** "Every table has row level security: a user can only touch rows where auth.uid() equals their id, and only the signed-in role has table grants. We set a content security policy and security headers, guard login redirects against open-redirect tricks, and the only secret, the AI key, lives in a server environment variable and is never in the code or the browser."
4. **Innovation (50 s):** "boAt shoppers search in mixed language, but the store search only matches keywords. Our assistant understands Tanglish, Hinglish, Manglish, Tenglish, Kanglish and English: 'bro enakitta 1500 iruku, gym ku earbuds venum'. It reads budget, product and use, recommends real products with a reason, and replies in the same style, optionally spoken. It also answers store questions like warranty and returns, compares two products and looks up prices. The rules run offline in the browser. For anything they cannot answer, the robot chat can call our server route, which asks an AI model with real catalog products as context, checks every product it picks against the catalog, rate limits by IP, and falls back to the rules if the AI is off or fails."
5. **Mocked versus real (15 s):** "Real: auth, database, row level security, catalog data and the assistant. Mocked: payments, stock, delivery dates, and ratings and review counts, which the public feed does not include."
6. **Honest limits (10 s):** "The catalog is a snapshot, the AI rate limit is per server instance, and the account page reads orders from the browser copy."
7. **Ask (10 s):** "Does the assistant show what you wanted from an extra feature, and is a snapshot catalog fine for this round?"

## Likely jury questions
- *Why Supabase?* Auth, Postgres and row level security without writing a server.
- *How is the wishlist secured?* RLS policy `auth.uid() = user_id` for all operations, grants only to the authenticated role.
- *Guests?* localStorage, merged into the tables on sign-in.
- *Is the API key safe?* It is only read in the server route from `BOAT_AI_KEY`; the CSP also blocks the browser from calling the AI provider directly.
- *Can the AI invent products?* It only sees catalog candidates and every id it returns is re-checked against them.
- *Why a snapshot instead of live Shopify?* Speed, reliability and no cross-origin or rate-limit risk; refresh with `node scripts/build-catalog.mjs`.
- *What if the AI or network fails?* The assistant falls back to the offline rules.
