# Telegram Mini App

Loyiha nomi (Vercel): `telegram-mini-app` (birinchi deploy'dan keyin aniq nomi shu yerga yoziladi)

## Stack
- React + TypeScript + Vite
- Telegram WebApp SDK (`index.html` dagi `<script>`), yordamchi: `src/telegram.ts`
- Ranglar Telegram mavzusidan olinadi (`--tg-theme-*` CSS o'zgaruvchilari)

## Ishga tushirish
```
npm install
npm run dev     # lokal
npm run build   # tekshirish
```

## Deploy tartibi
Vercel'ga production deploy:
```
npx vercel deploy --prod --yes --token "$VERCEL_TOKEN"
```
`VERCEL_TOKEN` hech qachon repoga yozilmaydi. Deploy'dan keyin chiqqan manzil BotFather'da
bot menyu tugmasiga (Menu Button) yoki Mini App sozlamasiga ulanadi.

## Qoidalar
- Foydalanuvchi dasturchi emas: javoblar o'zbek tilida, oddiy va qadamma-qadam.
- Maxfiy kalitlar (bot token, Vercel token, Supabase service key) faqat environment o'zgaruvchilarida.
