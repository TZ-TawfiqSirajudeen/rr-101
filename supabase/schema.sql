-- Run in Supabase dashboard > SQL Editor. App also works without it (localStorage fallback).
create table if not exists public.profiles (id uuid primary key references auth.users on delete cascade, full_name text, phone text, address jsonb, created_at timestamptz default now());
create table if not exists public.wishlist (user_id uuid references auth.users on delete cascade, product_id text, created_at timestamptz default now(), primary key (user_id, product_id));
create table if not exists public.cart_items (user_id uuid references auth.users on delete cascade, product_id text, variant_id text, qty int not null default 1, primary key (user_id, product_id, variant_id));
create table if not exists public.orders (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users on delete cascade, items jsonb, total numeric, created_at timestamptz default now());
alter table public.profiles enable row level security; alter table public.wishlist enable row level security; alter table public.cart_items enable row level security; alter table public.orders enable row level security;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own wishlist" on public.wishlist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own cart" on public.cart_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own orders" on public.orders for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name') on conflict do nothing; return new; end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

-- Table privileges: RLS policies only filter rows; the role still needs GRANTs. Signed-in users only (no anon access).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.wishlist, public.cart_items, public.orders to authenticated;
revoke all on public.profiles, public.wishlist, public.cart_items, public.orders from anon;
revoke truncate, references, trigger on public.profiles, public.wishlist, public.cart_items, public.orders from authenticated;

-- Hardening (optional, idempotent): the trigger function is SECURITY DEFINER; nobody should be able to EXECUTE it directly.
-- (It returns `trigger`, so PostgREST cannot call it as an RPC anyway; this is defence in depth.) The trigger itself still fires.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
