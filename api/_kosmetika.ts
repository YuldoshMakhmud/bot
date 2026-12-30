import { escapeHtml, HttpError, json, readJson, requireUser, str } from './_lib.js'
import { appUrl, tgApi } from './bot.js'

// /kosmetika namunasi: yangi buyurtma (do'kon egasiga boradigan) va holat (mijozga boradigan) xabarlari
// sinab ko'rayotgan odamning O'ZINING Telegram'iga keladi. Boshqa odamga yuborib bo'lmaydi, hech narsa saqlanmaydi.
// Alohida fayl emas, /api/settings?shop=kosmetika orqali ishlaydi (Vercel'da 12 ta funksiya chegarasi).

type Body = { title?: unknown; text?: unknown; view?: unknown; til?: unknown; shop?: unknown }

export const isKosmetika = (req: Request) => new URL(req.url).searchParams.get('shop') === 'kosmetika'

export async function kosmetikaPost(req: Request) {
  const user = requireUser(req)
  const b = await readJson<Body>(req)
  const title = str(b.title, 120)
  const text = str(b.text, 2500)
  if (!title || !text) throw new HttpError(400, 'empty')

  const ru = b.til === 'ru'
  const q = new URLSearchParams({ v: b.view === 'ega' ? 'ega' : 'buyurtma' })
  if (ru) q.set('til', 'ru')
  const shop = str(b.shop, 40)
  if (shop) q.set('shop', shop)

  const res = await tgApi('sendMessage', {
    chat_id: user.id,
    parse_mode: 'HTML',
    text: `<b>${escapeHtml(title)}</b>\n\n${escapeHtml(text)}`,
    reply_markup: {
      inline_keyboard: [[{ text: ru ? 'Открыть заказ' : 'Buyurtmani ochish', web_app: { url: `${appUrl(req)}/kosmetika?${q}` } }]],
    },
  })
  if (res.ok) return json({ ok: true })
  console.error('kosmetika sendMessage', res.error_code, res.description)
  // 403: odam botga hali /start bosmagan
  throw new HttpError(res.error_code === 403 ? 409 : 502, res.error_code === 403 ? 'start_bot' : 'telegram_error')
}
