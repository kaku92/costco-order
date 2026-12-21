-- 在 Supabase 後台 → SQL Editor 貼上整段執行
-- 先把最下面的 '你的Email' 換成你在 Supabase 建立的團主帳號 Email

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  period text not null,
  name text not null check (char_length(name) between 1 and 50),
  contact text check (char_length(contact) <= 100),
  note text check (char_length(note) <= 500),
  pickup int not null default 0,
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 200),
  total int,
  paid boolean not null default false
);

alter table public.orders enable row level security;

-- 客人（沒登入）只能新增訂單，不能看別人的
drop policy if exists "anyone can place order" on public.orders;
create policy "anyone can place order" on public.orders
  for insert to anon, authenticated with check (paid = false);

-- 只有團主帳號能看、改、刪
drop policy if exists "owner reads" on public.orders;
create policy "owner reads" on public.orders
  for select to authenticated using (auth.jwt() ->> 'email' = '你的Email');
drop policy if exists "owner updates" on public.orders;
create policy "owner updates" on public.orders
  for update to authenticated using (auth.jwt() ->> 'email' = '你的Email');
drop policy if exists "owner deletes" on public.orders;
create policy "owner deletes" on public.orders
  for delete to authenticated using (auth.jwt() ->> 'email' = '你的Email');
