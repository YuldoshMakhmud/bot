import { escapeHtml, HttpError, json, readJson, requireUser, str } from './_lib.js'
import { appUrl, tgApi } from './bot.js'

// /klinika namunasi: yozilish, eslatma va "natija tayyor" xabarlari
// sinab ko'rayotgan odamning O'ZINING Telegram'iga keladi. Boshqa odamga yuborib bo'lmaydi, hech narsa saqlanmaydi.
// Alohida fayl emas, /api/settings?shop=klinika orqali ishlaydi (Vercel'da 12 ta funksiya chegarasi).

type Body = { title?: unknown; text?: unknown; view?: unknown; til?: unknown; shop?: unknown }

export const isKlinika = (req: Request) => new URL(req.url).searchParams.get('shop') === 'klinika'

export async function klinikaPost(req: Request) {
  const user = requireUser(req)
  const b = await readJson<Body>(req)
  const title = str(b.title, 120)
  const text = str(b.text, 1500)
  if (!title || !text) throw new HttpError(400, 'empty')

  const ru = b.til === 'ru'
  const q = new URLSearchParams({ v: b.view === 'ega' ? 'ega' : 'men' })
  if (ru) q.set('til', 'ru')
  const shop = str(b.shop, 40)
  if (shop) q.set('shop', shop)

  const res = await tgApi('sendMessage', {
    chat_id: user.id,
    parse_mode: 'HTML',
    text: `<b>${escapeHtml(title)}</b>\n\n${escapeHtml(text)}`,
    reply_markup: {
      inline_keyboard: [[{ text: ru ? 'Открыть приложение' : 'Ilovani ochish', web_app: { url: `${appUrl(req)}/klinika?${q}` } }]],
    },
  })
  if (res.ok) return json({ ok: true })
  console.error('klinika sendMessage', res.error_code, res.description)
  // 403: odam botga hali /start bosmagan
  throw new HttpError(res.error_code === 403 ? 409 : 502, res.error_code === 403 ? 'start_bot' : 'telegram_error')
}
