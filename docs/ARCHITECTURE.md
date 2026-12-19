# Architecture (as built): boAt Lifestyle rebuild

A rebuild of boat-lifestyle.com for Reverse.Rebuilt.101, live at https://rr-101.vercel.app (repo `TZ-TawfiqSirajudeen/rr-101`). It is a Next.js 16 App Router app (TypeScript, Tailwind v4) deployed on Vercel. The 500-product catalog is a snapshot of boAt's public Shopify `products.json`, baked into the build as `src/data/catalog.json`; no runtime call to Shopify exists. Server components render the pages and one static route handler, `/api/catalog`, serves a slim copy to client components. Guests keep cart, wishlist, coupon and orders in `localStorage`; signed-in users also sync cart, wishlist, profile and orders to Supabase Postgres, protected by row level security. Auth is Supabase email and password through `@supabase/ssr`. The "ask anything" assistant is hybrid: an offline rule engine runs in the browser, and an optional server route `/api/assistant` calls the Anthropic Messages API (key only in the server env var `BOAT_AI_KEY`).

![System diagram](architecture.svg)

## 1. System context and containers

```mermaid
flowchart LR
  U["Shopper (browser)"]
  subgraph Browser
    UI["React client components"]
    LS[("localStorage: cart, wishlist, coupon, orders, profile")]
    RULES["Rule engine src/lib/assistant"]
  end
  subgraph Vercel["Next.js 16 on Vercel"]
    SC["Server components: home, collections, product, search"]
    CAT["GET /api/catalog (static)"]
    AI["POST /api/assistant (nodejs)"]
    PX["proxy.ts: refresh Supabase session cookie"]
    JSON[("src/data/catalog.json baked into build")]
  end
  subgraph Supabase
    AUTH["Supabase Auth (email + password)"]
    PG[("Postgres + RLS: profiles, wishlist, cart_items, orders")]
  end
  SHOP["Shopify public products.json"]
  ANTH["Anthropic Messages API"]
  U --> UI
  UI --> LS
  UI --> RULES
  UI -->|"page requests"| PX
  PX --> SC
  SC --> JSON
  UI -->|"fetch catalog"| CAT
  CAT --> JSON
  UI -->|"supabase-js with anon publishable key"| AUTH
  UI -->|"supabase-js, RLS as authenticated"| PG
  PX -->|"getUser, 1.5 s cap"| AUTH
  UI -->|"AI fallback"| AI
  AI -->|"server env BOAT_AI_KEY"| ANTH
  AI --> JSON
  SHOP -.->|"build time: scripts/build-catalog.mjs"| JSON
```

## 2. Page and route map

```mermaid
flowchart TD
  ROOT["layout.tsx: Providers, Header, Footer, BottomNav, RobotAssistant"]
  ROOT --> HOME["/ home (server)"]
  ROOT --> COLL["/collections (redirects to /collections/all)"]
  COLL --> COLLH["/collections/[handle] (server, Listing)"]
  ROOT --> SEARCH["/search?q= (server, Listing)"]
  ROOT --> PDP["/products/[handle] (server, PdpClient; 40 pre-rendered, rest on demand)"]
  ROOT --> CART["/cart (client)"]
  ROOT --> WISH["/wishlist (client)"]
  ROOT --> LOGIN["/login"]
  ROOT --> SIGNUP["/signup"]
  ROOT --> ACCT["/account (client, redirects to /login?next=)"]
  ROOT --> CHK["/checkout (client, redirects to /login?next=)"]
  ROOT --> APIC["/api/catalog GET (static)"]
  ROOT --> APIA["/api/assistant GET status, POST ask"]
  LOGIN --> AF["AuthForm uses safeNext()"]
  SIGNUP --> AF
```

## 3. Data flow: guest versus signed-in cart and wishlist

```mermaid
sequenceDiagram
  participant U as Shopper
  participant P as Providers (React context)
  participant L as localStorage
  participant S as Supabase (RLS)
  U->>P: add to cart / toggle heart
  P->>L: write boat_cart, boat_wishlist
  Note over P,S: Guest: nothing leaves the browser
  U->>P: sign in
  P->>S: auth.signInWithPassword
  S-->>P: session (onAuthStateChange)
  P->>S: select profile, cart_items, wishlist for auth.uid()
  S-->>P: saved rows
  P->>P: union of local lines and server rows
  P->>S: upsert merged cart_items and wishlist
  U->>P: later add / qty change / remove
  P->>L: write local copy
  P->>S: upsert or delete one row
  U->>P: place order at /checkout
  P->>L: prepend to boat_orders
  P->>S: insert into orders
```

## 4. Assistant decision flow

```mermaid
flowchart TD
  IN["User text (chat or header search)"] --> ANS["answer(text, catalog) in browser"]
  ANS --> K{"kind"}
  K -->|"compare: two products"| CMP["Side-by-side table"]
  K -->|"product: name + number"| PRD["Price and rating card"]
  K -->|"faq: store help words"| FAQ["FAQ answer, tanglish or hinglish if matched"]
  K -->|"recommend: natural shopping sentence"| REC["Chips, reply in same language style, 3 picks"]
  K -->|"help: unknown question"| HLP["Help card with examples"]
  K -->|"plain: short or keyword"| PLN["Normal /search"]
  HLP --> Q{"Robot chat only: AI enabled?"}
  PLN --> Q
  Q -->|"yes, or user pressed Ask AI"| API["POST /api/assistant"]
  Q -->|"no"| RENDER
  API --> V["Server: candidates, Anthropic call, picks re-checked against catalog"]
  V -->|"ok"| AIR["AI reply with up to 3 products"]
  V -->|"disabled, rate limited, error"| FB["Fall back to rules result"]
  CMP --> RENDER["Render message"]
  PRD --> RENDER
  FAQ --> RENDER
  REC --> RENDER
  AIR --> RENDER
  FB --> RENDER
```

## 5. Database (supabase/schema.sql)

```mermaid
erDiagram
  AUTH_USERS ||--o| PROFILES : "id (signup trigger creates row)"
  AUTH_USERS ||--o{ WISHLIST : "user_id"
  AUTH_USERS ||--o{ CART_ITEMS : "user_id"
  AUTH_USERS ||--o{ ORDERS : "user_id"
  PROFILES {
    uuid id PK
    text full_name
    text phone
    jsonb address
    timestamptz created_at
  }
  WISHLIST {
    uuid user_id PK
    text product_id PK
    timestamptz created_at
  }
  CART_ITEMS {
    uuid user_id PK
    text product_id PK
    text variant_id PK
    int qty
  }
  ORDERS {
    uuid id PK
    uuid user_id
    jsonb items
    numeric total
    timestamptz created_at
  }
```

RLS notes: RLS is enabled on all four tables. Each has one `for all` policy (`own profile`, `own wishlist`, `own cart`, `own orders`) with `using` and `with check` of `auth.uid() = id` (profiles) or `auth.uid() = user_id`. Table privileges are granted only to the `authenticated` role; everything is revoked from `anon`. `handle_new_user()` is `security definer`, fires on `auth.users` insert, and has its EXECUTE revoked from public, anon and authenticated. Product ids are plain text that match the catalog JSON; there is no products table, the catalog is not in the database.

## 6. Security layers

```mermaid
flowchart LR
  REQ["Request"] --> H["next.config.ts headers: CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy"]
  H --> PXY["proxy.ts: session cookie refresh only"]
  PXY --> APP["App: safeNext() redirect guard, parseJSON() defensive localStorage reads"]
  APP --> API["API: input cap 300 chars, per-IP limit 12 per 60 s, picks validated, key only in server env"]
  API --> DB["Supabase: auth.uid() RLS, grants to authenticated only, anon revoked"]
```

## Component map

| Folder | Responsibility |
|---|---|
| `src/app/` | Routes, layout, global CSS; server pages for home, collections, product, search; client pages for cart, checkout, account, wishlist |
| `src/app/api/catalog` | Static JSON of the slim catalog (`allSlim()`) for client components |
| `src/app/api/assistant` | Optional server AI route: GET reports `enabled`, POST asks the model |
| `src/components/` (root) | Header, Footer, ProductCard, ProductRow, CartDrawer, BottomNav, AssistantSearch (header search), Providers (auth, cart, wishlist contexts), `useVoice` |
| `src/components/home/` | Hero carousel and home sections |
| `src/components/listing/` | Listing grid and URL-driven filter shell |
| `src/components/pdp/` | Product page client: variants, quantity, delivery check, offers |
| `src/components/assistant/` | RobotAssistant floating chat (rules plus AI) |
| `src/components/auth/` | AuthForm, CartLines, `useCatalog` (cached `/api/catalog` fetch, `COUPONS`) |
| `src/components/motion/` | Animated search placeholder |
| `src/lib/` | `catalog.ts` (server-only JSON access), `filter.ts` (URL filters and sort), `format.ts`, `safe.ts`, `types.ts` |
| `src/lib/assistant/` | Rule engine: `lexicon`, `parse`, `recommend`, `reply`, `faq`, `lookup`, `index` (`answer()`) |
| `src/utils/supabase/` | Browser client (used) and server client (present, currently unused) |
| `src/proxy.ts` | Refreshes the Supabase session cookie on page requests |
| `scripts/` | `build-catalog.mjs` (Shopify pages to `catalog.json`), `assistant-test.mjs` |
| `supabase/schema.sql` | Tables, RLS, grants, signup trigger |

## State management

- No Redux or server state library. `Providers.tsx` holds three React contexts: `AuthCtx`, `CartCtx`, `WishCtx`.
- Guest state lives in `localStorage` keys `boat_cart`, `boat_wishlist`, `boat_profile`, `boat_coupon`, `boat_orders`.
- On sign-in, local and server rows are merged, then each change is written to both. Supabase failures are swallowed, so the app keeps working from local state if tables are missing.
- Filters and search live in the URL, so listing views are shareable.
- Catalog on the client is fetched once from `/api/catalog` and cached in module memory.

## Mocked versus real

| Real | Mocked |
|---|---|
| Supabase Auth, Postgres tables, RLS | Payments (checkout takes no money) |
| 500 real boAt products, titles, prices, MRP, images, variants (snapshot) | Delivery dates and pincode check |
| Orders insert into Supabase | Stock levels |
| Assistant rules over real catalog; optional real AI call | Ratings and review counts (generated deterministically, not in the public feed) |

## Security notes

- CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` are set for all paths in `next.config.ts`. `script-src` allows `'unsafe-inline'` because Next.js inlines bootstrap scripts (no nonce setup). `connect-src` allows only self and Supabase, so the browser can never call Anthropic directly.
- `safeNext()` accepts only same-origin, path-absolute `next=` targets.
- The Supabase publishable (anon) key is public by design; data safety comes from RLS and grants.
- `BOAT_AI_KEY` is read only in `src/app/api/assistant/route.ts` on the server. Never commit it or prefix it with `NEXT_PUBLIC_`.
- The AI route caps input at 300 characters, treats shopper text as untrusted in the prompt, sends only catalog candidates and store FAQ as context, and re-validates `pick_ids` against those candidates.
- `/account` and `/checkout` are guarded client-side (redirect to `/login?next=`); the data itself is protected server-side by RLS.

## Testing and how to run

```bash
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev                    # http://localhost:3000
npm run build && npm start     # production check
npm run lint
node scripts/assistant-test.mjs   # rule engine checks against the real catalog
node scripts/build-catalog.mjs    # refresh catalog.json from scripts/products_p*.json
```

Environment variables (names only): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, optional `BOAT_AI_KEY` (server only), optional `BOAT_AI_MODEL` (default `claude-haiku-5-5`). Run `supabase/schema.sql` once in the Supabase SQL editor. Without `BOAT_AI_KEY` the AI route answers 503 and the chat uses rules only.

## Known limits

- The catalog is a static snapshot; prices and stock go stale until `build-catalog.mjs` is rerun and redeployed.
- The AI rate limiter is in memory per server instance and trusts `x-forwarded-for`; it is best effort, not a hard quota.
- Only the floating robot chat uses the AI route. The header search uses the rules only.
- The Account page lists orders from `localStorage` only; orders are inserted into Supabase but not read back.
- `/account` and `/checkout` guards are client-side redirects; `proxy.ts` does not block routes.
- Manglish, Tenglish and Kanglish replies are not reviewed by native speakers.
- Ratings, reviews, stock and delivery dates are generated sample data.
