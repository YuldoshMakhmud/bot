-- /mumtoza sahifasi (teri konsultatsiyasi): matnlar va admin paroli. Do'kon jadvallaridan alohida.
-- Supabase -> SQL Editor ga nusxalab, "Run" bosing. Qayta ishga tushirsa ham zarar qilmaydi.

create table if not exists mumtoza_settings (
  key text primary key,          -- 'site' matnlar, 'auth' parol xeshi, 'guard:...' noto'g'ri urinishlar
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Faqat server (service role) o'qiydi va yozadi
alter table mumtoza_settings enable row level security;
