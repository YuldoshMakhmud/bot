-- /crm sahifasi (mijozlar bilan ishlash): har bir foydalanuvchining o'z CRM'i. Do'kon jadvallaridan alohida.
-- Supabase -> SQL Editor ga nusxalab, "Run" bosing. Qayta ishga tushirsa ham zarar qilmaydi.

create table if not exists crm_spaces (
  tg_id bigint primary key,            -- egasining Telegram id si
  data jsonb not null,                 -- mijozlar, vazifalar, sozlama (api/_crm.ts dagi Crm turi)
  rev int not null default 1,          -- har yozuvda oshadi, ikki joydan bir vaqtda yozilsa adashmaslik uchun
  wa_phone text unique,                -- ulangan WhatsApp raqami (faqat raqamlar)
  wa_code text unique,                 -- WhatsApp'ni ulash kodi, 15 daqiqa ishlaydi
  wa_code_at timestamptz,
  wa_seen timestamptz,                 -- WhatsApp'dan oxirgi xabar: 24 soatdan keyin oddiy xabar yuborib bo'lmaydi
  sent_morning date,                   -- kunlik xabar shu sanada yuborilgan
  sent_evening date,
  seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Faqat server (service role) o'qiydi va yozadi
alter table crm_spaces enable row level security;
