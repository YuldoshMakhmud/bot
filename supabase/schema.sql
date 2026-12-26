-- Do'kon uchun baza. Supabase -> SQL Editor ga to'liq nusxalab, "Run" bosing.

create table if not exists shop_categories (
  id bigint generated always as identity primary key,
  name_uz text not null,
  name_ru text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists shop_products (
  id bigint generated always as identity primary key,
  category_id bigint references shop_categories(id) on delete set null,
  name_uz text not null,
  name_ru text not null,
  description_uz text not null default '',
  description_ru text not null default '',
  price bigint not null check (price >= 0),
  image_url text,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists shop_orders (
  id bigint generated always as identity primary key,
  tg_user_id bigint not null,
  tg_username text,
  customer_name text not null,
  phone text not null,
  address text not null,
  comment text not null default '',
  items jsonb not null,
  total bigint not null,
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'delivering', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists shop_orders_user_idx on shop_orders (tg_user_id, created_at desc);
create index if not exists shop_products_category_idx on shop_products (category_id);

-- Jadvallarga faqat server (service role kaliti) kira oladi.
alter table shop_categories enable row level security;
alter table shop_products enable row level security;
alter table shop_orders enable row level security;

-- Mahsulot rasmlari uchun ochiq bucket.
insert into storage.buckets (id, name, public)
values ('shop-products', 'shop-products', true)
on conflict (id) do nothing;

-- To'lov kartasi va boshqa sozlamalar (admin paneldan o'zgartiriladi).
create table if not exists shop_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table shop_settings enable row level security;

-- To'lov cheki (yopiq bucket, admin faqat vaqtinchalik havola orqali ko'radi).
alter table shop_orders add column if not exists receipt_path text;
insert into storage.buckets (id, name, public)
values ('shop-receipts', 'shop-receipts', false)
on conflict (id) do nothing;

-- Davlatlar: O'zbekiston (price, so'm) va Koreya (price_kr, won).
-- Narx bo'sh (null) bo'lsa, mahsulot o'sha davlatda sotilmaydi.
alter table shop_products alter column price drop not null;
alter table shop_products add column if not exists price_kr bigint check (price_kr >= 0);
alter table shop_orders add column if not exists country text not null default 'uz' check (country in ('uz', 'kr'));
-- To'lov kartalari: shop_settings dagi payment_uz va payment_kr kalitlari.

-- Bosh sahifadagi aylanib turadigan bannerlar (admin paneldan boshqariladi).
-- country null = ikkala davlatda ko'rinadi; category_id bo'lsa, bosilganda shu kategoriya ochiladi.
create table if not exists shop_banners (
  id bigint generated always as identity primary key,
  image_url text not null,
  title_uz text not null default '',
  title_ru text not null default '',
  category_id bigint references shop_categories(id) on delete set null,
  country text check (country in ('uz', 'kr')),
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table shop_banners enable row level security;

-- Top / Yangi belgilari va chegirma (eski narx hozirgidan katta bo'lsa chegirma ko'rinadi)
alter table shop_products
  add column if not exists is_top boolean not null default false,
  add column if not exists is_new boolean not null default false,
  add column if not exists old_price bigint,
  add column if not exists old_price_kr bigint;
