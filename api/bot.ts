import { createHash } from 'node:crypto'
import { crmTelegram, isWa, waPost, waVerify } from './_crm.js'
import { handle, isAdmin, json, type TgUser } from './_lib.js'

const TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? ''

/** Webhook so'rovlari haqiqatan Telegram'dan kelganini tekshirish uchun maxfiy so'z. */
export function webhookSecret() {
  return createHash('sha256').update('webhook:' + TOKEN).digest('hex').slice(0, 48)
}

export function appUrl(req: Request) {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || req.headers.get('x-forwarded-host') || new URL(req.url).host
  return `https://${host}`
}

export async function tgApi(method: string, body: unknown) {
  const res = await fetch(`https://api.telegram.org/bot${TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  return (await res.json()) as { ok: boolean; description?: string; error_code?: number }
}

type Update = { message?: { chat: { id: number; type: string }; from?: TgUser; text?: string } }

// Telegram bot webhook: /start, /kiyim, /bogcha, /klinika, /kosmetika, /sadaf, /crm (yoki ?start=bogcha, ?start=klinika, ?start=kosmetika, ?start=sadaf, ?start=crm havolasi) va /admin buyruqlari.
// ?wa=1 bo'lsa, WhatsApp webhook'i: CRM buyruqlari (_crm.ts).
export const GET = handle(async (req) => (isWa(req) ? waVerify(req) : json({ ok: false }, 404)))

export const POST = handle(async (req) => {
  if (isWa(req)) return waPost(req)
  if (req.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret()) return json({ ok: false }, 401)
  const update = (await req.json()) as Update
  const msg = update.message
  if (!msg?.text || !msg.from || msg.chat.type !== 'private') return json({ ok: true })
  const cmd = msg.text.split(/[\s@]/)[0]
  const ru = msg.from.language_code === 'ru'
  const url = appUrl(req)

  if (cmd === '/admin') {
    if (isAdmin(msg.from)) {
      await tgApi('sendMessage', {
        chat_id: msg.chat.id,
        text: ru ? '⚙️ Админ-панель' : '⚙️ Admin panel',
        reply_markup: {
          inline_keyboard: [
            [{ text: ru ? 'Открыть админ-панель' : 'Admin panelni ochish', web_app: { url: `${url}/admin` } }],
            [{ text: ru ? '👕 Админ: магазин одежды' : "👕 Kiyim do'koni admini", web_app: { url: `${url}/ilgak/admin` } }],
          ],
        },
      })
    } else {
      await tgApi('sendMessage', { chat_id: msg.chat.id, text: ru ? 'Эта команда только для админов.' : "Bu buyruq faqat adminlar uchun." })
    }
  } else if (cmd === '/kiyim') {
    // Alohida kiyim do'koni (asosiy do'kondan mustaqil)
    await tgApi('sendMessage', {
      chat_id: msg.chat.id,
      text: ru ? '👕 Магазин одежды ILGAK/06' : "👕 ILGAK/06 kiyim do'koni",
      reply_markup: { inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: `${url}/ilgak` } }]] },
    })
  } else if (cmd === '/bogcha' || (cmd === '/start' && msg.text.split(/\s+/)[1] === 'bogcha')) {
    // Bog'chalar uchun namuna: hisobot yuborilsa, shu chatga keladi
    await tgApi('sendMessage', {
      chat_id: msg.chat.id,
      text: ru
        ? '🧸 Дневной отчёт из детского сада.\n\nОткройте раздел «Воспитатель», отправьте отчёт, и он придёт сюда, как его получат родители.'
        : "🧸 Bog'chadan kunlik hisobot.\n\n«Ustoz» bo'limini oching va hisobot yuboring: u ota-onalarga qanday borsa, shu yerga xuddi shunday keladi.",
      reply_markup: { inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: `${url}/bogcha${ru ? '?til=ru' : ''}` } }]] },
    })
  } else if (cmd === '/klinika' || (cmd === '/start' && msg.text.split(/\s+/)[1] === 'klinika')) {
    // Klinikalar uchun namuna: yozilish, eslatma va natija xabarlari shu chatga keladi
    await tgApi('sendMessage', {
      chat_id: msg.chat.id,
      text: ru
        ? '🩺 Запись в клинику.\n\nВыберите врача и свободный стул: подтверждение придёт сюда. В разделе «Клиника» видно, как запись получает администратор.'
        : "🩺 Klinikaga yozilish.\n\nShifokorni va bo'sh stulni tanlang: tasdiq xabari shu yerga keladi. «Klinika» bo'limida yozuv administratorga qanday ko'rinishini ko'rasiz.",
      reply_markup: { inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: `${url}/klinika${ru ? '?til=ru' : ''}` } }]] },
    })
  } else if (cmd === '/kosmetika' || (cmd === '/start' && msg.text.split(/\s+/)[1] === 'kosmetika')) {
    // Kosmetika do'konlari uchun namuna: teri tahlili, buyurtma xabari shu chatga keladi
    await tgApi('sendMessage', {
      chat_id: msg.chat.id,
      text: ru
        ? '💗 Магазин косметики с анализом кожи.\n\nСфотографируйте лицо и ответьте на 13 вопросов: приложение подберёт уход. Сделайте пробный заказ, и он придёт сюда так, как его получает владелец магазина.'
        : "💗 Teri tahlili bilan kosmetika do'koni.\n\nYuzingizni suratga oling va 13 savolga javob bering: ilova sizga mos parvarishni tanlaydi. Sinab buyurtma bering, u do'kon egasiga qanday borsa, shu yerga xuddi shunday keladi.",
      reply_markup: { inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: `${url}/kosmetika${ru ? '?til=ru' : ''}` } }]] },
    })
  } else if (cmd === '/sadaf' || (cmd === '/start' && msg.text.split(/\s+/)[1] === 'sadaf')) {
    // Sadaf Sut uchun namuna: buyurtma va kuryer xabarlari shu chatga keladi
    await tgApi('sendMessage', {
      chat_id: msg.chat.id,
      text: ru
        ? '🥛 Sadaf Sut: заказ и доставка (образец).\n\nСделайте пробный заказ: он придёт сюда так, как его получит сотрудник магазина. Во вкладках «Магазин» и «Курьер» видна другая сторона.'
        : "🥛 Sadaf Sut: buyurtma va yetkazish (namuna).\n\nSinab buyurtma bering: u do'kon xodimiga qanday borsa, shu yerga xuddi shunday keladi. «Do'kon» va «Kuryer» bo'limlarida boshqa tomoni ko'rinadi.",
      reply_markup: { inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: `${url}/sadaf-dokon${ru ? '?til=ru' : ''}` } }]] },
    })
  } else if (cmd === '/crm' || (cmd === '/start' && msg.text.split(/\s+/)[1] === 'crm')) {
    await crmTelegram(url, msg.chat.id, msg.text, msg.from.language_code, true)
  } else if (cmd === '/start') {
    await tgApi('sendMessage', {
      chat_id: msg.chat.id,
      text: ru
        ? '👋 Добро пожаловать!\n\nОткройте магазин и сделайте пробный заказ: он придёт сюда так, как его получает владелец магазина.'
        : "👋 Xush kelibsiz!\n\nDo'konni ochib, sinab buyurtma bering: u do'kon egasiga qanday borsa, shu yerga xuddi shunday keladi.",
      // Asosiy tugma: O'zbekiston namunasi (/uz). Koreyadagi mijozlar uchun eski do'kon ikkinchi tugmada.
      reply_markup: {
        inline_keyboard: [
          [{ text: ru ? '🛍 Открыть магазин' : "🛍 Do'konni ochish", web_app: { url: `${url}/uz${ru ? '?til=ru' : ''}` } }],
          [{ text: ru ? 'Магазин для Кореи' : "Koreyadagi do'konlar uchun", web_app: { url } }],
        ],
      },
    })
  } else {
    // Qolgan matn: CRM buyrug'i bo'lishi mumkin (hisobot, yangi Aziza 901234567 ...)
    await crmTelegram(url, msg.chat.id, msg.text, msg.from.language_code, false)
  }
  return json({ ok: true })
})
