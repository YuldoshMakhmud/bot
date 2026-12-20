# Do'kon mini app'ni ishga tushirish (qadamma-qadam)

Dasturlashni bilish shart emas. Hammasi brauzer orqali qilinadi, taxminan 20 daqiqa.
Sizga 4 ta qiymat kerak bo'ladi va ularni **faqat Vercel sozlamalariga** yozasiz
(chatga yoki GitHub'ga yozmang).

| Nomi | Nima u | Qayerdan olinadi |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | Botingiz kaliti | 1-qadam |
| `ADMIN_IDS` | Sizning Telegram ID raqamingiz | 2-qadam |
| `SUPABASE_URL` | Baza manzili | 3-qadam |
| `SUPABASE_SERVICE_ROLE_KEY` | Baza kaliti | 3-qadam |

## 1. Bot yaratish
1. Telegram'da **@BotFather** ni oching, `/newbot` yozing.
2. Bot uchun nom va `..._bot` bilan tugaydigan username yozing.
3. BotFather bergan uzun kalitni (masalan `123456:ABC-...`) saqlab qo'ying. Bu `TELEGRAM_BOT_TOKEN`.

## 2. O'z Telegram ID'ingizni bilish
1. Telegram'da **@userinfobot** ni oching va `/start` bosing.
2. U yozgan `Id:` raqam sizning `ADMIN_IDS` qiymatingiz. Bir nechta admin bo'lsa vergul bilan yozing: `111,222`.

## 3. Baza (Supabase)
Baza allaqachon tayyor: **telegram-shop** loyihasi, jadvallar va rasm papkasi yaratilgan.
Sizga faqat ikkita qiymatni olish kerak:
- `SUPABASE_URL` = `https://lfddyyoterhpzbgzboaf.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY`: [shu sahifani oching](https://supabase.com/dashboard/project/lfddyyoterhpzbgzboaf/settings/api-keys),
  **service_role** (yoki **Secret keys**) qatoridagi kalitni ko'rsatib (**Reveal**), nusxalang.
  Bu maxfiy kalit: uni faqat Vercel'ga yozing, hech kimga yubormang.

## 4. Vercel'ga joylash
1. [vercel.com](https://vercel.com) ga GitHub akkauntingiz bilan kiring.
2. **Add New → Project** bosing, `bot` repo'sini tanlab **Import** bosing.
3. **Environment Variables** bo'limiga yuqoridagi 4 ta qiymatni bittadan qo'shing.
4. **Deploy** bosing. Bir daqiqadan so'ng `https://....vercel.app` manzil chiqadi. Shuni nusxalang.

Keyin har safar GitHub'dagi `main` o'zgarsa, Vercel o'zi yangilaydi.

## 5. Botni sozlash (bitta havola)
1. Telegram'da botingizni oching va `/start` bosing.
2. Telefon brauzerida shu manzilni oching (o'z Vercel manzilingiz bilan):
   `https://SIZNING-SAYT.vercel.app/api/setup`
3. Ekranda `"ok": true` va `Bot sozlandi ✅` chiqsa, tayyor. Bu bitta qadam botga menyu tugmasini
   (**Do'kon**), `/start` va `/admin` buyruqlarini o'zi ulaydi.

## 6. Tekshirish
- Botda `/start` bosing: **Do'konni ochish** tugmasi chiqadi. Pastdagi **Do'kon** menyu tugmasi ham ishlaydi.
- Mijozlar faqat do'konni ko'radi. Admin panel do'konda yo'q.
- Botga `/admin` yozing: faqat sizga (`ADMIN_IDS`) **Admin panelni ochish** tugmasi chiqadi.
  Boshqa odam yozsa, "faqat adminlar uchun" javobi oladi.
- Admin panelda avval kategoriya, keyin mahsulot qo'shing.
- Do'kon tepasida **O'zbekiston / Koreya** tanlanadi. Mahsulot qo'shganda har davlat uchun alohida narx yozasiz
  (so'm va won). Narx bo'sh qolgan davlatda mahsulot ko'rinmaydi.
- Admin panel → **Bannerlar** bo'limida bosh sahifadagi aylanib turadigan bannerlarni qo'shasiz (gorizontal rasm, 2:1).
  Banner bosilganda ochiladigan kategoriyani va qaysi davlatda ko'rinishini tanlash mumkin.
- Admin panel → **To'lov** bo'limida har davlat uchun alohida karta (raqam, turi yoki bank, egasi) yozing.
  Mijoz buyurtma berayotganda shu kartani ko'radi, pulni o'tkazadi va chek rasmini yuklaydi.
  Chek buyurtma xabari bilan birga botga keladi va admin panelda buyurtma ichida ko'rinadi.
- Boshqa telefondan buyurtma berib ko'ring: buyurtma botga xabar bo'lib keladi.

## Muammo bo'lsa
- "Xatolik yuz berdi" chiqsa: Vercel'dagi 4 ta qiymat to'g'ri yozilganini tekshiring va **Redeploy** qiling.
- `/admin` ishlamasa: `ADMIN_IDS` raqami @userinfobot bergan raqamga tengmi, tekshiring, keyin `/api/setup` ni qayta oching.
- Buyurtma xabari kelmasa: botda `/start` bosilganmi, tekshiring.
