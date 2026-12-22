-- 目前資料庫的結構（已由 Claude 透過 Supabase 連接器建立，僅供參考）
-- 團主名單：public.admins（只能在 Supabase 後台加人）
-- 訂單：public.orders
--   客人（anon）只能新增，不能讀；只有 admins 名單裡的人能讀／改／刪

create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  period text not null check (char_length(period) <= 60),
  name text not null check (char_length(name) between 1 and 50),
  contact text check (char_length(contact) <= 100),
  note text check (char_length(note) <= 500),
  pickup int not null default 0 check (pickup between 0 and 20),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 200),
  total int,
  paid boolean not null default false
);
alter table public.orders enable row level security;

create schema private;
create function private.is_admin() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())); $$;

create policy "customers place order" on public.orders for insert to anon with check (paid = false);
create policy "admin inserts" on public.orders for insert to authenticated with check ((select private.is_admin()));
create policy "admin reads"   on public.orders for select to authenticated using ((select private.is_admin()));
create policy "admin updates" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes" on public.orders for delete to authenticated using ((select private.is_admin()));

-- 新增團主：先在 Authentication → Users 建帳號，再執行
-- insert into public.admins (user_id) select id from auth.users where email = '團主Email';

-- 已買到的件數（3 位團主共用）
create table public.purchases (
  period text not null, item_key text not null, qty int not null check (qty between 0 and 999),
  updated_at timestamptz not null default now(), primary key (period, item_key)
);
alter table public.purchases enable row level security;
-- 只有 admins 能讀寫（policies 同 orders，用 private.is_admin()）

-- 整團限量：public.item_caps (period, item_id, cap)，所有人可讀，只有團主可改
-- 新增訂單時由 trigger private.check_order_caps() 檢查，超過就拒絕（錯誤訊息 STOCK:ITEM:剩餘件數）
-- 客人頁用 public.stock_status(period, name, contact) 取得各限量商品已訂件數（只回傳數字，不含個資）
-- 設定限量範例：
-- insert into public.item_caps (period, item_id, cap) values ('2026/12/21 – 2027/02/14', '283928', 3);
