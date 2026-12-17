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

## 5. Manzilni botga ulash
1. @BotFather → `/mybots` → botingizni tanlang.
2. **Bot Settings → Menu Button → Configure menu button**.
3. Vercel manzilini yuboring, keyin tugma nomini yozing (masalan `Do'kon`).
4. Ixtiyoriy: **Bot Settings → Configure Mini App → Enable Mini App** va shu manzilni yuboring.
5. Botni oching va `/start` bosing (bot sizga buyurtma xabarlarini yubora olishi uchun bu shart).

## 6. Tekshirish
- Botdagi **Do'kon** tugmasini bosing. Pastda **Admin** bo'limi ko'rinsa, siz admin ekansiz.
- **Admin → Kategoriyalar** da kategoriya, **Admin → Mahsulotlar** da mahsulot qo'shing.
- Boshqa telefondan buyurtma berib ko'ring: buyurtma botga xabar bo'lib keladi.

## Muammo bo'lsa
- "Xatolik yuz berdi" chiqsa: Vercel'dagi 4 ta qiymat to'g'ri yozilganini tekshiring va **Redeploy** qiling.
- Admin bo'limi ko'rinmasa: `ADMIN_IDS` raqami @userinfobot bergan raqamga tengmi, tekshiring.
- Buyurtma xabari kelmasa: botda `/start` bosilganmi, tekshiring.
