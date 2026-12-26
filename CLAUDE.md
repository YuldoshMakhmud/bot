# Telegram Mini App

Sayt (Vercel, production): https://bot-orpin-nine.vercel.app (Vercel GitHub repo orqali `main` dan deploy qiladi)

Telegram'dagi onlayn do'kon: katalog, qidiruv, savat, buyurtma (adminga bot orqali xabar),
profil (buyurtmalar tarixi), o'zbek/rus tili. Tepada davlat tanlash (O'zbekiston `price` so'm / Koreya `price_kr` won):
narx null bo'lsa mahsulot o'sha davlatda ko'rinmaydi; to'lov kartalari `shop_settings` da `payment_uz` / `payment_kr`. Checkout'da tanlangan davlat to'lov kartasi (admin paneldagi "To'lov" bo'limidan
o'zgaradi) va to'lov cheki yuklash (yopiq `shop-receipts` bucket, adminga botda rasm bo'lib keladi). Mahsulot belgilari: `is_top`, `is_new`, chegirma `old_price` / `old_price_kr` (hozirgi narxdan katta bo'lsa -% ko'rinadi); bosh sahifada Top/Yangi/Chegirma javonlari, filtr va saralash. Bosh sahifa bannerlari `shop_banners` (admin "Bannerlar" bo'limi, davlat va kategoriya bo'yicha). Admin panel do'kondan alohida: `/admin` sahifasi,
botdagi `/admin` buyrug'i orqali faqat `ADMIN_IDS` ga ochiladi. Bot webhook: `api/bot.ts`, bir martalik sozlash: `/api/setup`.

Mijozlarga ko'rsatiladigan landing page: `/sohalar` (`public/sohalar.html`, rasmlar `public/sohalar/`), do'kondan mustaqil, bitta HTML fayl.
5 soha x 3 dizayn uslubi, namunaviy ma'lumotlar bilan. To'g'ri havola: `/sohalar#telefon-toza`. Aloqa uchun fayldagi `TELEGRAM` ga username yoziladi.

Mijoz uchun namuna do'kon: `/halal-market` (`public/halal-market.html`, rasmlar `public/halal-market/`), Halal Market Люблино (Moskva), rus tilida,
asosiy do'kon va bazadan mustaqil. Tovarlar fayl boshidagi `ITEMS` da, buyurtmalar faqat brauzerda saqlanadi.

Mijoz uchun namuna do'kon: `/infini-beauty` (`public/infini-beauty.html`, rasmlar `public/infini-beauty/`), Infini Beauty (Koreya kosmetikasi), rus tilida,
mustaqil. Tovar, rasm va chakana narxlar mijozning Telegram kanalidan, ulgurji narx namunaviy (`OPT`, `OPT_MIN`), 7 valyuta kursi `CUR` da.

Namuna do'kon: `/ilgak` (`public/ilgak.html`, rasmlar `public/ilgak/`), ILGAK/06 kiyim do'koni (7 kategoriya x 6 rang), Instagram reeldagi g'oya bo'yicha
(ilgichdagi ranglarni surib tanlash), o'zbek/rus tili, asosiy mini app va bazadan mustaqil. Kategoriyalar fayldagi `CATS` da,
ranglar `COLORS` da, rasm nomi `<kategoriya>-<rang>.webp`; buyurtma `TG` dagi username'ga tayyor Telegram xabari bo'lib boradi.

## Stack
- React + TypeScript + Vite (frontend, `src/`)
- Vercel serverless funksiyalari (`api/`), Supabase (service role kaliti faqat serverda)
- Baza sxemasi: `supabase/schema.sql` (Supabase loyihasi `telegram-shop`, ref `lfddyyoterhpzbgzboaf`, eu-central-1)
- Har bir API so'rovi Telegram `initData` imzosi bilan tekshiriladi (`api/_lib.ts`), adminlar `ADMIN_IDS` orqali
- Telegram WebApp SDK (`index.html` dagi `<script>`), yordamchi: `src/telegram.ts`
- Ranglar Telegram mavzusidan olinadi (`--tg-theme-*` CSS o'zgaruvchilari)

## Ishga tushirish
```
npm install
npm run dev     # lokal
npm run build   # tekshirish
npx tsc -p api/tsconfig.json   # API turlarini tekshirish
```

## Environment o'zgaruvchilari (Vercel)
`TELEGRAM_BOT_TOKEN`, `ADMIN_IDS`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (namuna: `.env.example`).
Foydalanuvchi uchun to'liq qo'llanma: `QOLLANMA.md`.

## Deploy tartibi
Asosiy yo'l: Vercel GitHub repo'ga ulangan, `main` ga push bo'lsa o'zi deploy qiladi.
Qo'lda (CLI orqali):
Vercel'ga production deploy:
```
npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"
```
`VERCEL_TOKEN` hech qachon repoga yozilmaydi. Deploy'dan keyin chiqqan manzil BotFather'da
bot menyu tugmasiga (Menu Button) yoki Mini App sozlamasiga ulanadi.

## Qoidalar
- Foydalanuvchi dasturchi emas: javoblar o'zbek tilida, oddiy va qadamma-qadam.
- Maxfiy kalitlar (bot token, Vercel token, Supabase service key) faqat environment o'zgaruvchilarida.
