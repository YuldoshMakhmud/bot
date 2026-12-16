-- Do'kon uchun baza. Supabase -> SQL Editor ga to'liq nusxalab, "Run" bosing.

create table if not exists categories (
  id bigint generated always as identity primary key,
  name_uz text not null,
  name_ru text not null,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists products (
  id bigint generated always as identity primary key,
  category_id bigint references categories(id) on delete set null,
  name_uz text not null,
  name_ru text not null,
  description_uz text not null default '',
  description_ru text not null default '',
  price bigint not null check (price >= 0),
  image_url text,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists orders (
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

create index if not exists orders_user_idx on orders (tg_user_id, created_at desc);
create index if not exists products_category_idx on products (category_id);

-- Jadvallarga faqat server (service role kaliti) kira oladi.
alter table categories enable row level security;
alter table products enable row level security;
alter table orders enable row level security;

-- Mahsulot rasmlari uchun ochiq bucket.
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;
