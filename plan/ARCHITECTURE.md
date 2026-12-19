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
