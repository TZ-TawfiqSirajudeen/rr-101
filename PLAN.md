# PLAN: boAt Lifestyle (https://www.boat-lifestyle.com/)
Assigned: 10:02 | Build 10:25 -> 11:25 (60 min) | Stack: Next.js (App Router, TS, Tailwind) + Supabase (@supabase/ssr)
Repo: https://github.com/TZ-TawfiqSirajudeen/rr-101/
Secrets: only in .env.local (gitignored). NEVER commit. Supabase DB password and Anthropic key from text.txt are NOT used in code (assistant is rule-based, no API key).

## Decisions (merged from the 3 planning agents)
- Data: seed from boAt public Shopify `/products.json?limit=250` (fetch ONCE, save locally; site 429s if hammered). Real collection handles: `true-wireless-earbuds` works, `earbuds` is EMPTY. Architecture/Innovation docs guessed some handles: verify against `/collections.json` before use.
- Variants are colour-only (single `Color` option), swatches swap the gallery image.
- Rating, review count and feature chips are not in products.json: synthesize.
- Innovation: multilingual assistant (rule-based, offline). Ported to TS module + client component.
- Starter is Vite, not Next.js: reuse logic/data shape/lexicon only (see ARCHITECTURE.md).
- UNVERIFIED (needs a browser look): listing filter/sort labels, PDP layout, login flow, yellow #fcc50b / cyan #00aeb9.
- Fallback: USE_LOCAL flag (bundled catalog + localStorage) if Supabase breaks.

---
# PART 1: RECON

## 1. Platform: CONFIRMED Shopify (Metropolis theme-ish, jQuery, Judge.me reviews)
- `/products.json?limit=250` 200 OK, public, 250 items/page (use `&page=N`). `/collections.json?limit=50` 200 (many collections, ~160KB; some products_count 0).
- `/collections/<handle>/products.json` works ONLY with real handles: `earbuds` returned empty; `true-wireless-earbuds` works. `/cart.js` works (token, items, item_count).
- `/search/suggest.json` and collection HTML pages: 429 rate limit (don't hammer; save JSON locally once).
- Product shape: id, title (long SEO: "boAt Airdopes Alpha | True Wireless Earbuds with 35 Hours Playback, 13mm Drivers..."), handle, body_html (often empty), vendor "boAtlifestylein", product_type (e.g. "Home Audio"), tags[] (e.g. "Audio-Category", "newlaunch", "meta-label-just launched", "allprod" - tags drive badges/categories), published_at.
- variants[]: id, title, option1/2/3, sku, available, price (string "5999.00"), compare_at_price ("20900.00"), featured_image{src,width,height,variant_ids}, grams.
- options: usually single `Color` (e.g. values ['Premium Black']); name/values from `options[]`. Variants are colour swatches only.
- images[]: id, position, src, width, height, variant_ids. Image URL: `https://cdn.shopify.com/s/files/1/0057/8938/4802/files/<name>.png?v=...` (1500x1500). Append `&width=400` for sized thumbs (Shopify CDN param).
- Discount % computed = (compare_at-price)/compare_at (e.g. Rs 999 vs 3,990 = "75% off").
- Rating/reviews/"Hours Playback" chips are NOT in products.json (Judge.me + metafields) -> synthesize: rating 4.x, review count, playback/feature chip from tags/title.

## 2. Section inventory (from homepage HTML text; order approximate)
Home:
1. Announcement bar slider (2 msgs): "Get Extra 5% Off On Prepaid Orders | Code: BOATHEAD | Shop Now!" / "Get additional 5% off on Prepaid Orders | Code: XMAS26 | Shop Now"
2. Header: logo "boAt Lifestyle", nav verbatim: `Categories`, `boAt Personalisation`, `Corporate Orders`, `Gifting Store`, `More`; search icon, "Hi boAthead!" / `Login`, cart with count badge.
   - Search drawer: "Most Searched And Bought" chips: True Wireless, Earphones, Personalized Products, Smart Watches, Nirvana, Wireless Neckbands, Bluetooth Speakers, Headphones, Powerbanks, Dashcams, Projectors, Trimmers, Wired, Soundbars.
   - Categories mega menu: True Wireless Earbuds, Smart Watches, Wireless Speakers, Party Speakers, Power Banks, Gaming Series, Chargers and Cables, Wired Earphones, Limited Edition, Wireless Headphones, Wired Headphones, Nirvana Series, Home Audio, Dashcams, Projectors, Trimmers, Mobile Accessories, Soundbars; "Expand More / Back / View All".
   - More: Daily Deals, Installation Services, Blogs, Refer & Earn, Careers, Store Locator, Track Your Order.
3. Shop-by-category (mobile tiles): wireless earphones, earbuds, headphones, smart watches, home audio.
4. Hero banner carousel (image banners).
5. Trust strip: "12+3 Months Warranty", "GST Billing", "Free Express Delivery*", "7-day Replacement".
6. Product rows (carousels) headed: `Exclusive Offers`, `Top Deals`, `Hot Picks For You`, `Best Of boAt`, `Shop by Lifestyle`, `Best Sellers`.
7. Product card: image, feature chip ("50 Hours Playback", "BT Calling"), rating pill "4.8 star | 246", gift badge ("Free Spotify"), "+2" colour dots, title, "Sale price Rs999", "Regular price Rs3,990", "75% off", coupon ("EXTRA Rs100 OFF").
8. Footer: newsletter, link columns, social, app badges (not verified).
Listing (UNVERIFIED, general Shopify): breadcrumb, title, product count, Filter (price, colour, rating, category/feature tags), Sort (Featured / Best selling / Alphabetical / Price low-high / Price high-low / Date new-old: Shopify defaults, confirm in browser), 2-col mobile grid.
PDP (UNVERIFIED): gallery thumbs + main, title, rating (Judge.me), price/MRP/% off, colour swatches, offers/coupons box, pincode delivery check, Add to Cart + Buy Now, feature icons (warranty, replacement), description/specs/FAQ/reviews.
Cart: right slide-out "Your Cart"; empty state "Your cart is feeling lonely" + `Start shopping`. Login: account drawer/page, "Hi boAthead!" greeting (phone/OTP likely - unverified).

## 3. Design tokens
- Font: `Metropolis, Arial, sans-serif` (also Montserrat loaded). Substitute Montserrat/Poppins.
- Colours (counts in HTML): #000000 (dominant, header/sections), #ffffff, text #1a2024, accent #db1313 (red, sale/badges), blues #24249c #0a3fa8 #1E69C4, grey #808080 #adacac, playbook says yellow #fcc50b / cyan #00aeb9 (not top in raw count; verify).
- Radii: 50% (dots/avatars), 8px, 10px, 4px, .25rem; cards ~8-10px.
- Container: breakpoints 768px, 1200px (container ~1200px), 1600px max on wide.
- Page is huge (2.7MB HTML), image-heavy carousels.

## 4. Six features: how real site does it
1. Listing: Shopify collection pages, grid of cards with chip/rating/colour dots/price/MRP/% off; handles like true-wireless-earbuds, smart-watches, wireless-speakers, home-audio, wired-and-wireless-headphones, dashcams, mobile-accessories.
2. Search/filter/sort: search drawer with "Most Searched And Bought" chips + predictive results; collection filter+sort sidebar/drawer (Shopify storefront filters; labels unverified); price-band collections ("Earbuds Under 1000..5000").
3. Product + variants: single `Color` option as swatches, per-variant featured_image swaps gallery; price/compare_at per variant.
4. Cart: AJAX slide-out mini-cart (cart.js), count badge, empty state text above, prepaid-discount coupons (BOATHEAD, XMAS26) advertised.
5. Auth+profile: "Hi boAthead!" + Login in header drawer; Shopify customer accounts (`/account`); addresses page exists (customers-addresses section).
6. Wishlist: not seen in homepage text; likely heart icon on cards via app (unverified). Implement heart on card+PDP+header count in localStorage.

## 5. Playbook verification (ecom-site-playbooks boAt card)
- Confirmed: Shopify; Metropolis; text #1a2024; nav items Categories / boAt Personalisation / Corporate Orders / Gifting Store; sections Exclusive Offers / Top Deals / Hot Picks For You / Best Of boAt; jQuery plausible.
- Correct/add: nav also has `More`; "Shop by Lifestyle", "Best Sellers" rows; yellow #fcc50b / cyan #00aeb9 NOT confirmed by hex frequency (red #db1313 and blues more frequent) - eyeball screenshot before trusting; variants confirmed colour-only (single `Color` option); INR formatted `Rs3,990` with Indian grouping.
- Not checked: PDP/listing visual layout, filter labels, sort labels, login flow (needs browser).
- Data plan: fetch `/products.json?limit=250` once into data file (real names, prices, images from cdn.shopify.com; hotlinking works).

---
# PART 2: ARCHITECTURE
# Architecture: boAt Lifestyle rebuild (60 min, build 10:25 to 11:25)

## 1. One-line summary
boAt Lifestyle rebuild: a Next.js (App Router, TS, Tailwind) storefront for audio/wearables, seeded from boAt's public Shopify `/products.json`, with Supabase Auth + Postgres (RLS) for accounts, wishlist and cart, plus the multilingual shopping assistant (Tanglish/Hinglish) as the innovation.

## 2. System diagram
```
Browser
 └─ Next.js 15 (App Router, TS, Tailwind)
     ├─ Server Components: Home, Collection, Product (read products/variants via utils/supabase/server.ts)
     ├─ Client Components: Navbar, FilterBar, VariantPicker, CartDrawer, WishlistButton, AuthForms, Assistant
     ├─ middleware.ts -> utils/supabase/middleware.ts (refresh session cookie, guard /account /wishlist)
     ├─ State: CartContext + WishlistContext (Supabase when logged in, localStorage when guest)
     └─ lib: filters.ts (search/filter/sort), assistant/ (lexicon + intent, pure, reused)
Supabase (Postgres + Auth): products, variants, profiles, wishlist, cart_items (RLS on)
Seed: scripts/seed.ts reads boat-lifestyle.com/products.json -> inserts via SQL/service role run locally (key never committed)
Deploy: Vercel; env vars set in dashboard.
```
Env (`.env.local`, git-ignored): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Helpers: `utils/supabase/{server,client,middleware}.ts` using `@supabase/ssr` + `@supabase/supabase-js`. No keys in code.

## 3. Routes
| Route | Page | Notes |
|---|---|---|
| `/` | Home | announcement bar, header, hero banner, category tiles, bestsellers, deals, footer |
| `/collections/[handle]` | Listing + search/filter/sort | `?q=&price=&color=&sort=`, URL is source of truth |
| `/products/[handle]` | Product | gallery, colour swatches, price/MRP/discount, add to cart, wishlist heart |
| `/cart` | Cart | qty, remove, totals, mock checkout button |
| `/login` `/signup` | Supabase Auth (email+password) | redirect back to `next` |
| `/account` | Profile | edit name/phone/address (profiles), sign out; protected |
| `/wishlist` | Wishlist | guests see localStorage list, merged on login |

## 4. Data model (Postgres, run in Supabase SQL editor)
```sql
create table products (
  id bigint primary key, handle text unique not null, title text not null,
  vendor text default 'boAt', product_type text, tags text[] default '{}',
  description text, image_url text, price numeric not null, compare_at_price numeric,
  rating numeric default 4.2, created_at timestamptz default now());
create table variants (
  id bigint primary key, product_id bigint references products(id) on delete cascade,
  title text, color text, hex text, price numeric not null, compare_at_price numeric,
  image_url text, available boolean default true);
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, phone text, address text, created_at timestamptz default now());
create table wishlist (
  user_id uuid references auth.users(id) on delete cascade,
  product_id bigint references products(id) on delete cascade,
  created_at timestamptz default now(), primary key (user_id, product_id));
create table cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  variant_id bigint references variants(id), qty int not null default 1 check (qty > 0),
  unique (user_id, variant_id));

alter table products enable row level security;
alter table variants enable row level security;
alter table profiles enable row level security;
alter table wishlist enable row level security;
alter table cart_items enable row level security;

create policy "catalog read" on products for select using (true);
create policy "variants read" on variants for select using (true);
create policy "profile own select" on profiles for select using (auth.uid() = id);
create policy "profile own insert" on profiles for insert with check (auth.uid() = id);
create policy "profile own update" on profiles for update using (auth.uid() = id);
create policy "wishlist own" on wishlist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cart own" on cart_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- auto-create profile on signup
create function handle_new_user() returns trigger language plpgsql security definer as $$
begin insert into profiles(id, full_name) values (new.id, new.raw_user_meta_data->>'full_name'); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
```
Seed mapping from Shopify JSON: `product.handle/title/product_type/tags/body_html/images[0].src`, `variants[].option1` = colour, `variants[].price/compare_at_price/available`.

## 5. Component map
`app/layout.tsx` (fonts, Navbar, Footer, providers) · `components/` Navbar (search, wishlist, cart, account), AnnouncementBar, HeroBanner, CategoryTiles, ProductCard, ProductGrid, FilterBar (price, colour, category), SortSelect, Gallery, VariantPicker (swatches), CartDrawer, CartLine, WishlistButton, AuthForm, ProfileForm, Assistant (innovation). `app/` pages per section 3, `middleware.ts`.

## 6. State
- Auth: Supabase session via cookies (`@supabase/ssr`); server components read user, client uses `onAuthStateChange`.
- Cart: `CartContext`. Logged in -> `cart_items` table; guest -> localStorage `boat_cart`, merged on login.
- Wishlist: same pattern, localStorage `boat_wishlist` for guests, `wishlist` table when logged in (RLS).
- Filters/sort/search: URL search params.

## 7. Six features
| # | Feature | Design | Files |
|---|---|---|---|
| 1 | Listing | server-fetched grid with ProductCard (discount badge, rating) | `app/page.tsx`, `collections/[handle]/page.tsx` |
| 2 | Search/filter/sort | `lib/filters.ts`; price range, colour, category; sort: Featured, Price low-high, Price high-low, Newest | `FilterBar.tsx`, `SortSelect.tsx` |
| 3 | Details + variants | colour swatch changes image/price; required before add | `products/[handle]/page.tsx`, `VariantPicker.tsx` |
| 4 | Cart | context + Supabase/localStorage, qty, totals | `CartContext.tsx`, `cart/page.tsx` |
| 5 | Auth + profile | `signInWithPassword`, `signUp`, protected `/account` | `login`, `signup`, `account` |
| 6 | Wishlist | heart toggle, table with RLS, guest localStorage fallback | `WishlistContext.tsx`, `wishlist/page.tsx` |

## 8. Mocked vs real
Real: Supabase Auth, Postgres tables, RLS, URL-driven filters, seeded boAt catalog. Mocked: payments/checkout (button shows order-placed screen, no gateway), stock levels, delivery dates, reviews. Images: boAt CDN URLs from `/products.json` for demo only, fall back to gradient placeholders if blocked.

## 9. Reuse from `rebuild-starter` (Vite + React, NOT Next.js)
Reuse as-is (copy/paste, rename .jsx to .tsx): `src/data/catalog.js` shape (options with colour swatches), `src/lib/assistant/*` lexicon + intent logic and `useVoice.js` (pure TS/JS, framework independent), `lib/products.js` search/filter/sort logic, `lib/cn.js`, ProductCard/Rating/SearchBox markup and Tailwind classes, index.css tokens.
Rewrite: routing (React Router -> App Router folders), stores (`store/*.jsx` localStorage auth -> Supabase Auth; cart/wishlist -> dual-mode contexts), `RequireAuth` -> middleware, `main.jsx/App.jsx`, `vite.config`, `vercel.json`. Add `'use client'` on any component using hooks/context.

## 10. Build order (60 min)
| Clock | Task |
|---|---|
| 10:25-10:35 | `create-next-app`, Tailwind tokens, install supabase libs, `.env.local`, utils/supabase helpers, middleware, run SQL schema + RLS |
| 10:35-10:45 | Seed script from `/products.json`, verify rows; layout, Navbar, Footer, Home skin |
| 10:45-10:58 | Collection listing + search/filter/sort; product page + colour variants |
| 10:58-11:08 | Auth (login/signup/account) + cart (guest localStorage first, then table) |
| 11:08-11:14 | Wishlist (guest + table) + merge on login |
| 11:14-11:20 | Port multilingual assistant into Navbar search |
| 11:20-11:25 | Fidelity pass at 1440/390, `next build`, deploy Vercel, smoke test |

## 11. Risks and fallbacks
- Supabase project/RLS/auth misconfigured -> flip `USE_LOCAL=true` flag: catalog from bundled `data/catalog.json`, auth/cart/wishlist in localStorage (same context interfaces).
- `/products.json` blocked or rate limited -> use the starter catalog / pre-saved JSON snapshot committed to repo.
- Email-confirmation blocks signup in demo -> disable "Confirm email" in Supabase Auth settings.
- Next.js `@supabase/ssr` cookie bugs -> keep client-only auth in `client.ts` for login, server read only for catalog.
- Behind schedule, cut: assistant voice, merge-on-login, sort extras, home polish. Never cut: variants, cart totals, login, wishlist, filters.

## 12. Technology choices
Next.js App Router (server fetch, file routes) · TypeScript (safe data shapes) · Tailwind (fast tokens) · Supabase (Auth + Postgres + RLS in one, no custom server) · Vercel (zero-config deploy).

---

# 3-minute jury script
1. **What we got (15 s):** "We got boAt Lifestyle, an Indian audio and wearables brand store, built on Shopify."
2. **What we found (40 s):** "In recon we saw bold red/black branding, an announcement bar, category tiles, bestseller carousels, and colour variants on every product. Its public `/products.json` gave us real product shapes. Listing is collection pages, filters are price and colour, variants are colour swatches, cart is a drawer, auth is account login, wishlist is a heart."
3. **Architecture (70 s):** "Frontend is Next.js App Router with TypeScript and Tailwind. Backend is Supabase: Auth for login, Postgres for products, variants, profiles, wishlist and cart. Row Level Security means each user only reads and writes their own wishlist, cart and profile; the catalog is public read. Keys live in env vars, not code. Product pages are server-rendered; filters live in the URL so every view is shareable. Guests get cart and wishlist in localStorage, which merge into their account on login."
4. **Innovation (30 s):** "boAt shoppers search in mixed language and the search bar only does keywords. Our assistant understands Tanglish and Hinglish like 'bro 1500 ku nalla earbuds', recommends from the catalog and replies in the same style, optionally spoken."
5. **Mocked vs real (15 s):** "Real: auth, database, RLS, catalog data. Mocked: payments, stock, delivery dates."
6. **Plan and risks (20 s):** "We build in 60 minutes in a fixed order, first deploy by 11:15. If Supabase fails we have a localStorage mode with the same interfaces."
7. **Ask (10 s):** "Is seeding from the public product feed fine, and does the assistant fit what you want to see?"

## Likely jury questions
- *Why Supabase?* Auth, database and RLS without writing a server.
- *How is wishlist secured?* RLS policy `auth.uid() = user_id` on all operations.
- *Guests?* localStorage, merged into the table on login.
- *Why not Shopify APIs?* Public JSON gives data only; cart/auth needed our own backend for the task.
- *What if the network fails?* Local mode flag with bundled catalog.

---
# PART 3: INNOVATION
# INNOVATION.md - boAt Lifestyle: "Ask boAt" multilingual shopping assistant

Site: boAt Lifestyle (audio + wearables, prices in INR). Stack: Next.js App Router + TypeScript.
Source: `~/.claude/skills/multilingual-assistant/code/` (plain JS, copy it, do not rewrite it).

## Honest statement (say this to the judges)
- Rule-based: a lexicon plus an edit-distance tolerant parser. It is NOT AI/LLM.
- Offline, on-device, no API key, no server call, nothing to leak. No credentials anywhere in this repo.
- Understands budget, product, use-case, companion and deadline words. Unknown words are ignored.
- Tanglish and Hinglish are the strongest. Manglish/Tenglish/Kanglish replies are not native-reviewed: do not demo them.
- Delivery days are mock data (default 4). The card already says so.
- Voice (mic) is Chrome/Edge only, needs internet, optional. Demo with typed text; voice is a bonus.
- Recommendations always come from our own catalog, so it cannot suggest a product that does not exist.

## 1. Port plan (Next.js App Router + TS)
1. Pure TS module (no React, no browser APIs) at `src/lib/assistant/`:
   `lexicon.ts`, `parse.ts`, `recommend.ts`, `reply.ts`, `index.ts`. Rename `.js` to `.ts`, add types (`Product`, `Req`, `Result`), keep logic identical. `index.ts` exports `understand(text, catalog, { buildUrl })`.
2. Client component `src/components/assistant/AssistantSearch.tsx` with `'use client'` at the top. It wraps the header search input (replace the existing SearchBox). Uses `useRouter()` from `next/navigation` for `router.push(filterUrl)` on Enter and "See all N matches".
3. `src/components/assistant/AssistantCard.tsx` (`'use client'`): chips, reply, up to 3 picks with Add to cart, "why this pick" line, "See all N matches".
4. `src/hooks/useVoice.ts` (`'use client'`, guard `window`/`webkitSpeechRecognition` inside `useEffect` so SSR does not crash). Optional.
5. Catalog: import the product array on the client (`import products from '@/data/products'`) or pass it as a prop from a server layout. 100-300 products is fine for the client bundle. No API route needed.
6. Catalog field mapping (in `recommend.ts`): `name, category(=product type), price, mrp, rating, reviews, tags, stock`. boAt/Shopify: map `product_type` to `category`, `variants[0].price` to `price`, `compare_at_price` to `mrp`. Keep `tags` (e.g. `bassheads`, `gaming`, `anc`).
7. Scripts: copy `scripts/assistant.test.mjs`, add boAt cases (section 6), run with `npx tsx scripts/assistant.test.ts`. Do not fall back to the `/shop` default URL.
8. `npm run build` and a typecheck must pass. Test: type `earbuds` (normal search still works), a sentence, Enter, clear X, 390 px width, console clean.

## 2. boAt GROUPS lexicon edits (`lexicon.ts`)
Split the starter's single `earphones` group so each boAt category is its own filter. Remove unused groups (shirt, sofa, etc.) so they never fire.
```ts
export const GROUPS = {
  earbuds:    ['earbud','earbuds','tws','airdopes','true-wireless','truewireless','buds'],
  neckband:   ['neckband','neckbands','rockerz','wireless-neckband'],
  earphones:  ['earphone','earphones','wired','bassheads','in-ear','earpods'],
  headphones: ['headphone','headphones','headset','over-ear','on-ear','gaming-headset'],
  smartwatch: ['watch','watches','smartwatch','smartwatches','wave','xtend','lunar','ultima','wearable','wearables','band'],
  speaker:    ['speaker','speakers','stone','aavante','party-speaker'],
  soundbar:   ['soundbar','soundbars','home-theatre','hometheatre'],
  trimmer:    ['trimmer','trimmers','grooming','shaver','beard'],
  charger:    ['charger','chargers','adapter','cable','cables','powerbank','power-bank','wall-charger'],
};
```
Add to `NATIVE_NOUNS`: `earphone`-like colloquials: `headset: 'headphones'`, `kaathu: 'earbuds'` (Tamil "ear", flag as unreviewed), `kaan: 'earbuds'`, `ghadi: 'smartwatch'`, `kadigaram: 'smartwatch'`, `gadiyaram: 'smartwatch'`, `bluetooth: 'earbuds'`. Add to `SCRIPT_MAP`: `'ஹெட்போன்': 'headphones'`, `'இயர்பட்ஸ்': 'earbuds'`, `'ஸ்பீக்கர்': 'speaker'`, `'ईयरबड्स': 'earbuds'`, `'हेडफोन': 'headphones'`, `'स्पीकर': 'speaker'`, `'स्मार्टवॉच': 'smartwatch'`.

Use-cases (replace `OCCASIONS` and `OCCASION_HINTS`; hints are matched against name/tags/category/description):
```ts
OCCASIONS = {
  gym:    ['gym','workout','exercise','running','jogging','sweat','sports','fitness'],
  gaming: ['gaming','game','gamer','pubg','bgmi','valorant','esports','lag'],
  travel: ['travel','trip','flight','commute','journey','metro','train','trek'],
  calls:  ['calls','call','meeting','meetings','wfh','office','online-class','class','mic','zoom'],
  bass:   ['bass','bassy','bassheads','thump','deep-bass','party','dj'],
  gift:   ['gift','present','parisu','tohfa','birthday','brother','sister'],
  casual: ['daily','everyday','college','casual','campus'],
};
OCCASION_HINTS = {
  gym:    ['ipx','sweatproof','waterproof','neckband','rockerz','sports','fitness','secure','band'],
  gaming: ['gaming','beast','low-latency','latency','rgb','headset','airdopes','bass'],
  travel: ['anc','noise','cancellation','enx','battery','playback','lightweight','neckband','case'],
  calls:  ['enx','mic','microphone','noise','call','calling','bluetooth-calling','airdopes'],
  bass:   ['bass','bassheads','boomin','stone','speaker','nirvana','rockerz','party'],
  gift:   ['gift','smartwatch','airdopes','speaker','stone'],
  casual: ['everyday','airdopes','neckband','wave','smartwatch'],
};
```
Budgets: the existing parser already handles `1500`, `1.5k`, `under/ke andar/kela/kulla/kammiya`, ranges and `lakh`. Add a test for `rs 999`, `1k`, `500 ku kela`, `2000 ke andar`. boAt price band: INR 299 to roughly 9,999, so no changes to the parser.
Also add boAt words to `LANG_MARKERS.tanglish` only if missing: `kaathu`, `paatu`, `sound`. Keep edits small and re-run the tests after each one.
Caveat (not yet verified): `parse.ts` and `reply.ts` may reference the old occasion keys (`party`, `wedding`, `office`, `trek`) in reply wording. After changing `OCCASIONS`, grep for those keys and run the tests. New keys `gaming/calls/bass/travel` need a one-line label in reply/chips.

## 3. filterUrl mapping (`buildUrl` passed to `understand`)
Default is `/shop?cat=&max=&min=&sort=`. boAt is Shopify-style, so route to collection handles with our own query params. Confirm the real handles during site-recon; these are the expected ones:
```ts
const HANDLE: Record<string,string> = {
  earbuds:'true-wireless-earbuds', neckband:'neckbands', earphones:'wired-earphones',
  headphones:'headphones', smartwatch:'smart-watches', speaker:'wireless-speakers',
  soundbar:'soundbars', trimmer:'trimmers', charger:'chargers-cables',
};
const buildUrl = (req) => {
  const g = req.groups.length === 1 ? HANDLE[req.groups[0]] : null;
  const p = new URLSearchParams();
  if (req.budget) { if (Number.isFinite(req.budget.max)) p.set('max', String(req.budget.max)); if (req.budget.min) p.set('min', String(req.budget.min)); }
  if (req.occasion) p.set('use', req.occasion);          // gym | gaming | travel | calls | bass
  p.set('sort', req.wantsBest ? 'rating' : req.pref==='cheap' ? 'price-asc' : req.pref==='premium' ? 'price-desc' : 'best-selling');
  return `${g ? `/collections/${g}` : '/collections/all'}?${p}`;
};
```
The collection page (`app/collections/[handle]/page.tsx`) must read `min`, `max`, `sort`, `use` from `searchParams` and apply them, otherwise the "See all N matches" link will land on an unfiltered page. `use` filters by tag/hints. If there is no time for `use`, drop it from the URL.

## 4. INR currency
`inr()` in `reply.ts` already formats `₹1,499` with `toLocaleString('en-IN')`. Use the same helper in the card and the cart (one shared `formatINR`). No other change. Show MRP struck through and the discount percent next to the price, as boAt does.

## 5. "Why this pick" line
Add `whyPick(req, product, result): string` in `reply.ts`, built from facts already in the data, no invention:
- budget: `Rs 1,299, within your Rs 1,500` (or `Rs 201 under budget`)
- rating: `4.3 stars from 18,200 reviews`
- discount: `45% off MRP` when `mrp > price`
- use-case: the first matched hint word, e.g. `has ANC for travel`, `IPX7 sweatproof for the gym`, `ENx mic for calls`
- deadline: `arrives in 2 days (sample data)` when a deadline was asked
Render as a small grey line under each pick: `Why: 4.3 stars from 18,200 reviews, 45% off, ANC for travel, Rs 201 under budget.` Say it in the reply language for the top pick only (Tanglish/Hinglish template strings), English for the other two.

## 6. Five rehearsed demo sentences
Run each one against the final catalog the day-of and write the real top pick into the test file. "Expected" is the intended behaviour; exact product names depend on the scraped catalog and are NOT verified yet.
1. Tanglish: `bro enakitta 1500 iruku, gym ku nalla neckband venum`
   Chips: Budget up to Rs 1,500 / neckband / Gym. Reply in Tanglish. Picks: top-rated Rockerz neckband(s) at or below 1,500 (IPX sweatproof preferred). Link: `/collections/neckbands?max=1500&use=gym&sort=best-selling`.
2. Hinglish: `mujhe 2000 ke andar gaming ke liye headphones chahiye`
   Chips: Budget up to Rs 2,000 / headphones / Gaming. Picks: headphones at or below 2,000 with gaming/low-latency/RGB hints. Link: `/collections/headphones?max=2000&use=gaming`.
3. English: `best TWS earbuds for calls under 2500`
   Chips: Budget up to Rs 2,500 / earbuds / Calls / Best rated. Picks: highest-rated Airdopes at or below 2,500 with ENx/mic hints. Link: `/collections/true-wireless-earbuds?max=2500&use=calls&sort=rating`.
4. Tanglish: `machan 3000 kulla smartwatch venum, girlfriend kooda gift ku, nalaiku`
   Chips: Budget up to Rs 3,000 / smartwatch / Gift / Date / Needed tomorrow. Picks: smartwatch within budget, in-time delivery first (mock days). Link: `/collections/smart-watches?max=3000&use=gift`.
5. Hinglish: `bhai party ke liye bass wala speaker dikhao 5000 tak`
   Chips: Budget up to Rs 5,000 / speaker / Bass (or Party). Picks: Stone/Aavante speakers at or below 5,000 with bass hints. Link: `/collections/wireless-speakers?max=5000&use=bass`.
Fallback line if a catalog gap breaks one: the "closest over budget" reply (`over[]`) is built in, so it never shows an empty card.
Sanity negatives (must NOT trigger the card): `airdopes 141` and `boat stone` (normal search keeps working).

## 7. 20-second demo script
- 0-4s: type `airdopes` and show normal suggestions and results (normal search is untouched).
- 4-8s: clear it, click the example chip `bro enakitta 1500 iruku, gym ku nalla neckband venum`.
- 8-15s: point at the chips (budget, neckband, gym), the Tanglish reply, the top pick with the "Why: rating, discount, sweatproof, under budget" line, and tap Add to cart (INR prices).
- 15-18s: click "See all N matches", landing on `/collections/neckbands?max=1500&use=gym` already filtered.
- 18-20s: one sentence: "Rule-based lexicon and spelling-tolerant parser, no AI, no API key, runs on-device, so it is instant and private. boAt buyers write in Tanglish and Hinglish, but the site only has English search."

## 8. Ported file list
| Source (skill) | Target in Next.js app |
|---|---|
| `lib/assistant/lexicon.js` | `src/lib/assistant/lexicon.ts` (boAt GROUPS and OCCASIONS above) |
| `lib/assistant/parse.js` | `src/lib/assistant/parse.ts` |
| `lib/assistant/recommend.js` | `src/lib/assistant/recommend.ts` (field mapping, buildUrl option) |
| `lib/assistant/reply.js` | `src/lib/assistant/reply.ts` (`inr`, add `whyPick`) |
| `lib/assistant/index.js` | `src/lib/assistant/index.ts` |
| `hooks/useVoice.js` | `src/hooks/useVoice.ts` (`'use client'`, SSR guard) |
| `components/assistant/AssistantCard.jsx` | `src/components/assistant/AssistantCard.tsx` |
| `components/SearchBox.jsx` | `src/components/assistant/AssistantSearch.tsx` (`'use client'`, `next/navigation` router) |
| `scripts/assistant.test.mjs` | `scripts/assistant.test.ts` (add the 5 sentences) |
| (new) | `app/collections/[handle]/page.tsx` must honour `min`, `max`, `sort`, `use` |

## 9. Minutes needed (about 40 total)
- Copy and convert to TS, fix types: 10
- boAt lexicon (GROUPS, OCCASIONS, hints, native words): 8
- AssistantSearch client component plus router/Next wiring, catalog import: 8
- buildUrl plus collection page reading params: 6
- `whyPick` line plus INR check: 4
- Tests with the 5 sentences against the real catalog, fix misses: 6
- Build, 390 px check, console check: 4
Cut order if short on time: voice, `use` param, `whyPick` for picks 2 and 3, native-script map. Never cut: the card, the chips, the filter link.
