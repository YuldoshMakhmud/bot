-- ILGAK/06 kiyim do'koni (/ilgak): asosiy do'kon jadvallaridan (shop_*) butunlay alohida.
-- Supabase -> SQL Editor ga nusxalab, "Run" bosing. Qayta ishga tushirsa ham zarar qilmaydi.

create table if not exists ilgak_categories (
  id bigint generated always as identity primary key,
  name_uz text not null,
  name_ru text not null,
  sort int not null default 0,
  -- Ko'rinish: hook ilmoqning tepadan ulushi, zoom va at rang doirachasidagi kesim (%)
  look jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists ilgak_products (
  id bigint generated always as identity primary key,
  category_id bigint references ilgak_categories(id) on delete set null,
  name_uz text not null,
  name_ru text not null,
  color_uz text not null default '',
  color_ru text not null default '',
  description_uz text not null default '',
  description_ru text not null default '',
  sizes text not null default 'S,M,L,XL',
  price bigint check (price >= 0),
  price_kr bigint check (price_kr >= 0),
  old_price bigint,
  old_price_kr bigint,
  image_url text,
  in_stock boolean not null default true,
  is_top boolean not null default false,
  is_new boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ilgak_products_category_idx on ilgak_products (category_id);

create table if not exists ilgak_orders (
  id bigint generated always as identity primary key,
  tg_user_id bigint not null,
  tg_username text,
  customer_name text not null,
  phone text not null,
  address text not null,
  comment text not null default '',
  items jsonb not null,
  total bigint not null,
  country text not null default 'uz' check (country in ('uz', 'kr')),
  receipt_path text,
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'delivering', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);
create index if not exists ilgak_orders_user_idx on ilgak_orders (tg_user_id, created_at desc);

create table if not exists ilgak_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists ilgak_banners (
  id bigint generated always as identity primary key,
  image_url text not null,
  title_uz text not null default '',
  title_ru text not null default '',
  category_id bigint references ilgak_categories(id) on delete set null,
  country text check (country in ('uz', 'kr')),
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Jadvallarga faqat server (service role kaliti) kira oladi.
alter table ilgak_categories enable row level security;
alter table ilgak_products enable row level security;
alter table ilgak_orders enable row level security;
alter table ilgak_settings enable row level security;
alter table ilgak_banners enable row level security;

-- Namunaviy tovarlar: faqat jadval bo'sh bo'lsa qo'shiladi.
insert into ilgak_categories (name_uz, name_ru, sort, look)
select v.a, v.b, v.c, v.d::jsonb from (values
  ('Xudi', 'Худи', 1, '{"hook":0.0256,"zoom":225,"at":24}'),
  ('Futbolka', 'Футболка', 2, '{"hook":0.0181,"zoom":250,"at":26}'),
  ('Rubashka', 'Рубашка', 3, '{"hook":0.018,"zoom":225,"at":22}'),
  ('Kurtka', 'Куртка', 4, '{"hook":0.018,"zoom":225,"at":24}'),
  ('Sviter', 'Свитер', 5, '{"hook":0.0183,"zoom":225,"at":25}'),
  ('Shim', 'Брюки', 6, '{"hook":0.0137,"zoom":215,"at":19}'),
  ('Ko''ylak', 'Платье', 7, '{"hook":0.0136,"zoom":250,"at":19}')
) as v(a, b, c, d)
where not exists (select 1 from ilgak_categories);

insert into ilgak_products (category_id, name_uz, name_ru, color_uz, color_ru, description_uz, description_ru, price, price_kr, image_url, sizes, is_top, is_new, old_price, old_price_kr)
select c.id, v.nu, v.nr, v.cu, v.cr, v.du, v.dr, v.p, v.pk, v.img, v.sz, v.tp, v.nw, v.op, v.ok from (values
  (1, 'Xudi', 'Kobalt xudi', 'Худи Кобальт', 'Kobalt', 'Кобальт', 'Erkin bichim / Qalin paxta', 'Свободный крой / Плотный хлопок', 420000, 48000, '/ilgak/xudi-kobalt.webp', 'S,M,L,XL', true, false, null::bigint, null::bigint),
  (2, 'Xudi', 'Zumrad xudi', 'Худи Изумруд', 'Zumrad', 'Изумруд', 'Erkin bichim / Qalin paxta', 'Свободный крой / Плотный хлопок', 390000, 45000, '/ilgak/xudi-zumrad.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (3, 'Xudi', 'Kulrang xudi', 'Худи Пепел', 'Kulrang', 'Пепел', 'Erkin bichim / Qalin paxta', 'Свободный крой / Плотный хлопок', 390000, 45000, '/ilgak/xudi-kulrang.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (4, 'Xudi', 'Sutrang xudi', 'Худи Сливки', 'Sutrang', 'Сливки', 'Erkin bichim / Qalin paxta', 'Свободный крой / Плотный хлопок', 390000, 45000, '/ilgak/xudi-sut.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (5, 'Xudi', 'Vino xudi', 'Худи Вино', 'Vino', 'Вино', 'Erkin bichim / Qalin paxta', 'Свободный крой / Плотный хлопок', 390000, 45000, '/ilgak/xudi-vino.webp', 'S,M,L,XL', false, false, 450000::bigint, 52000::bigint),
  (6, 'Xudi', 'Qora xudi', 'Худи Уголь', 'Qora', 'Уголь', 'Erkin bichim / Qalin paxta', 'Свободный крой / Плотный хлопок', 390000, 45000, '/ilgak/xudi-qora.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (7, 'Futbolka', 'Oq futbolka', 'Футболка Снег', 'Oq', 'Снег', 'Erkin bichim / Yumshoq paxta', 'Свободный крой / Мягкий хлопок', 150000, 17000, '/ilgak/futbolka-oq.webp', 'S,M,L,XL', true, false, null::bigint, null::bigint),
  (8, 'Futbolka', 'Qora futbolka', 'Футболка Уголь', 'Qora', 'Уголь', 'Erkin bichim / Yumshoq paxta', 'Свободный крой / Мягкий хлопок', 150000, 17000, '/ilgak/futbolka-qora.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (9, 'Futbolka', 'Havorang futbolka', 'Футболка Небо', 'Havorang', 'Небо', 'Erkin bichim / Yumshoq paxta', 'Свободный крой / Мягкий хлопок', 150000, 17000, '/ilgak/futbolka-osmon.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (10, 'Futbolka', 'Pushti futbolka', 'Футболка Роза', 'Pushti', 'Роза', 'Erkin bichim / Yumshoq paxta', 'Свободный крой / Мягкий хлопок', 150000, 17000, '/ilgak/futbolka-pushti.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (11, 'Futbolka', 'Xaki futbolka', 'Футболка Хаки', 'Xaki', 'Хаки', 'Erkin bichim / Yumshoq paxta', 'Свободный крой / Мягкий хлопок', 150000, 17000, '/ilgak/futbolka-xaki.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (12, 'Futbolka', 'Kobalt futbolka', 'Футболка Кобальт', 'Kobalt', 'Кобальт', 'Erkin bichim / Yumshoq paxta', 'Свободный крой / Мягкий хлопок', 150000, 17000, '/ilgak/futbolka-kobalt.webp', 'S,M,L,XL', false, false, 190000::bigint, 22000::bigint),
  (13, 'Rubashka', 'Havorang rubashka', 'Рубашка Небо', 'Havorang', 'Небо', 'To''g''ri bichim / Paxta oksford', 'Прямой крой / Хлопок оксфорд', 260000, 30000, '/ilgak/rubashka-osmon.webp', 'S,M,L,XL', false, true, null::bigint, null::bigint),
  (14, 'Rubashka', 'Oq rubashka', 'Рубашка Снег', 'Oq', 'Снег', 'To''g''ri bichim / Paxta oksford', 'Прямой крой / Хлопок оксфорд', 260000, 30000, '/ilgak/rubashka-oq.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (15, 'Rubashka', 'Kobalt rubashka', 'Рубашка Кобальт', 'Kobalt', 'Кобальт', 'To''g''ri bichim / Paxta oksford', 'Прямой крой / Хлопок оксфорд', 260000, 30000, '/ilgak/rubashka-kobalt.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (16, 'Rubashka', 'Qumrang rubashka', 'Рубашка Песок', 'Qumrang', 'Песок', 'To''g''ri bichim / Paxta oksford', 'Прямой крой / Хлопок оксфорд', 260000, 30000, '/ilgak/rubashka-qum.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (17, 'Rubashka', 'Pushti rubashka', 'Рубашка Роза', 'Pushti', 'Роза', 'To''g''ri bichim / Paxta oksford', 'Прямой крой / Хлопок оксфорд', 260000, 30000, '/ilgak/rubashka-pushti.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (18, 'Rubashka', 'Qora rubashka', 'Рубашка Уголь', 'Qora', 'Уголь', 'To''g''ri bichim / Paxta oksford', 'Прямой крой / Хлопок оксфорд', 260000, 30000, '/ilgak/rubashka-qora.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (19, 'Kurtka', 'Xaki kurtka', 'Куртка Хаки', 'Xaki', 'Хаки', 'Bomber / Molniyali', 'Бомбер / На молнии', 650000, 75000, '/ilgak/kurtka-xaki.webp', 'S,M,L,XL', false, true, null::bigint, null::bigint),
  (20, 'Kurtka', 'Qora kurtka', 'Куртка Уголь', 'Qora', 'Уголь', 'Bomber / Molniyali', 'Бомбер / На молнии', 650000, 75000, '/ilgak/kurtka-qora.webp', 'S,M,L,XL', true, false, null::bigint, null::bigint),
  (21, 'Kurtka', 'Indigo kurtka', 'Куртка Индиго', 'Indigo', 'Индиго', 'Bomber / Molniyali', 'Бомбер / На молнии', 650000, 75000, '/ilgak/kurtka-navy.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (22, 'Kurtka', 'Vino kurtka', 'Куртка Вино', 'Vino', 'Вино', 'Bomber / Molniyali', 'Бомбер / На молнии', 650000, 75000, '/ilgak/kurtka-vino.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (23, 'Kurtka', 'Qumrang kurtka', 'Куртка Песок', 'Qumrang', 'Песок', 'Bomber / Molniyali', 'Бомбер / На молнии', 650000, 75000, '/ilgak/kurtka-qum.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (24, 'Kurtka', 'Zumrad kurtka', 'Куртка Изумруд', 'Zumrad', 'Изумруд', 'Bomber / Molniyali', 'Бомбер / На молнии', 650000, 75000, '/ilgak/kurtka-zumrad.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (25, 'Sviter', 'Sutrang sviter', 'Свитер Сливки', 'Sutrang', 'Сливки', 'Erkin bichim / To''qilgan naqsh', 'Свободный крой / Узор «косы»', 340000, 39000, '/ilgak/sviter-sut.webp', 'S,M,L,XL', false, true, null::bigint, null::bigint),
  (26, 'Sviter', 'Vino sviter', 'Свитер Вино', 'Vino', 'Вино', 'Erkin bichim / To''qilgan naqsh', 'Свободный крой / Узор «косы»', 340000, 39000, '/ilgak/sviter-vino.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (27, 'Sviter', 'Indigo sviter', 'Свитер Индиго', 'Indigo', 'Индиго', 'Erkin bichim / To''qilgan naqsh', 'Свободный крой / Узор «косы»', 340000, 39000, '/ilgak/sviter-navy.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (28, 'Sviter', 'Kakao sviter', 'Свитер Какао', 'Kakao', 'Какао', 'Erkin bichim / To''qilgan naqsh', 'Свободный крой / Узор «косы»', 340000, 39000, '/ilgak/sviter-jigar.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (29, 'Sviter', 'Zumrad sviter', 'Свитер Изумруд', 'Zumrad', 'Изумруд', 'Erkin bichim / To''qilgan naqsh', 'Свободный крой / Узор «косы»', 340000, 39000, '/ilgak/sviter-zumrad.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (30, 'Sviter', 'Kulrang sviter', 'Свитер Пепел', 'Kulrang', 'Пепел', 'Erkin bichim / To''qilgan naqsh', 'Свободный крой / Узор «косы»', 340000, 39000, '/ilgak/sviter-kulrang.webp', 'S,M,L,XL', false, false, 420000::bigint, 48000::bigint),
  (31, 'Shim', 'Qumrang shim', 'Брюки Песок', 'Qumrang', 'Песок', 'To''g''ri bichim / Yon cho''ntaklar', 'Прямой крой / Боковые карманы', 290000, 33000, '/ilgak/shim-qum.webp', '30,32,34,36', true, false, null::bigint, null::bigint),
  (32, 'Shim', 'Qora shim', 'Брюки Уголь', 'Qora', 'Уголь', 'To''g''ri bichim / Yon cho''ntaklar', 'Прямой крой / Боковые карманы', 290000, 33000, '/ilgak/shim-qora.webp', '30,32,34,36', false, false, null::bigint, null::bigint),
  (33, 'Shim', 'Xaki shim', 'Брюки Хаки', 'Xaki', 'Хаки', 'To''g''ri bichim / Yon cho''ntaklar', 'Прямой крой / Боковые карманы', 290000, 33000, '/ilgak/shim-xaki.webp', '30,32,34,36', false, false, null::bigint, null::bigint),
  (34, 'Shim', 'Indigo shim', 'Брюки Индиго', 'Indigo', 'Индиго', 'To''g''ri bichim / Yon cho''ntaklar', 'Прямой крой / Боковые карманы', 290000, 33000, '/ilgak/shim-navy.webp', '30,32,34,36', false, false, null::bigint, null::bigint),
  (35, 'Shim', 'Kulrang shim', 'Брюки Пепел', 'Kulrang', 'Пепел', 'To''g''ri bichim / Yon cho''ntaklar', 'Прямой крой / Боковые карманы', 290000, 33000, '/ilgak/shim-kulrang.webp', '30,32,34,36', false, false, null::bigint, null::bigint),
  (36, 'Shim', 'Kakao shim', 'Брюки Какао', 'Kakao', 'Какао', 'To''g''ri bichim / Yon cho''ntaklar', 'Прямой крой / Боковые карманы', 290000, 33000, '/ilgak/shim-jigar.webp', '30,32,34,36', false, false, null::bigint, null::bigint),
  (37, 'Ko''ylak', 'Pushti ko''ylak', 'Платье Роза', 'Pushti', 'Роза', 'Midi uzunlik / Belida burma', 'Длина миди / Сборка на талии', 380000, 44000, '/ilgak/koylak-pushti.webp', 'S,M,L,XL', false, true, null::bigint, null::bigint),
  (38, 'Ko''ylak', 'Zumrad ko''ylak', 'Платье Изумруд', 'Zumrad', 'Изумруд', 'Midi uzunlik / Belida burma', 'Длина миди / Сборка на талии', 380000, 44000, '/ilgak/koylak-zumrad.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (39, 'Ko''ylak', 'Vino ko''ylak', 'Платье Вино', 'Vino', 'Вино', 'Midi uzunlik / Belida burma', 'Длина миди / Сборка на талии', 380000, 44000, '/ilgak/koylak-vino.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (40, 'Ko''ylak', 'Havorang ko''ylak', 'Платье Небо', 'Havorang', 'Небо', 'Midi uzunlik / Belida burma', 'Длина миди / Сборка на талии', 380000, 44000, '/ilgak/koylak-osmon.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint),
  (41, 'Ko''ylak', 'Qora ko''ylak', 'Платье Уголь', 'Qora', 'Уголь', 'Midi uzunlik / Belida burma', 'Длина миди / Сборка на талии', 380000, 44000, '/ilgak/koylak-qora.webp', 'S,M,L,XL', false, false, 450000::bigint, 52000::bigint),
  (42, 'Ko''ylak', 'Sutrang ko''ylak', 'Платье Сливки', 'Sutrang', 'Сливки', 'Midi uzunlik / Belida burma', 'Длина миди / Сборка на талии', 380000, 44000, '/ilgak/koylak-sut.webp', 'S,M,L,XL', false, false, null::bigint, null::bigint)
) as v(n, cat, nu, nr, cu, cr, du, dr, p, pk, img, sz, tp, nw, op, ok)
join ilgak_categories c on c.name_uz = v.cat
where not exists (select 1 from ilgak_products)
order by v.n;
