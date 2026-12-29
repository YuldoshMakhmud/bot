import { decodeImage, escapeHtml, HttpError, json, readJson, requireUser, str } from './_lib.js'
import { appUrl } from './bot.js'

// /bogcha namunasi: ustoz tomonida yuborilgan hisobot, e'lon yoki to'lov eslatmasi
// sinab ko'rayotgan odamning O'ZINING Telegram'iga keladi. Boshqa odamga yuborib bo'lmaydi, hech narsa saqlanmaydi.
// Alohida fayl emas, /api/settings?shop=bogcha orqali ishlaydi (Vercel'da 12 ta funksiya chegarasi).

const SAMPLE = ['rus', 'ingliz', 'mental', 'dzyudo', 'gimnastika']
const VIEWS = ['bugun', 'elon', 'tolov']

type Body = { title?: unknown; text?: unknown; photo?: unknown; view?: unknown; til?: unknown; shop?: unknown }

export const isBogcha = (req: Request) => new URL(req.url).searchParams.get('shop') === 'bogcha'

export async function bogchaPost(req: Request) {
  const user = requireUser(req)
  const b = await readJson<Body>(req)
  const title = str(b.title, 120)
  const text = str(b.text, 850)
  if (!title || !text) throw new HttpError(400, 'empty')

  const ru = b.til === 'ru'
  const q = new URLSearchParams({ v: VIEWS.includes(b.view as string) ? (b.view as string) : 'bugun' })
  if (ru) q.set('til', 'ru')
  const shop = str(b.shop, 40)
  if (shop) q.set('shop', shop)

  const message = `<b>${escapeHtml(title)}</b>\n\n${escapeHtml(text)}`
  const form = new FormData()
  form.append('chat_id', String(user.id))
  form.append('parse_mode', 'HTML')
  form.append('reply_markup', JSON.stringify({
    inline_keyboard: [[{ text: ru ? 'Открыть' : 'Ochish', web_app: { url: `${appUrl(req)}/bogcha?${q}` } }]],
  }))

  let method = 'sendMessage'
  if (SAMPLE.includes(b.photo as string)) {
    method = 'sendPhoto'
    form.append('photo', `${appUrl(req)}/bogcha/r-${b.photo}.jpg`)
  } else if (b.photo) {
    const img = decodeImage(b.photo)
    method = 'sendPhoto'
    form.append('photo', new Blob([new Uint8Array(img.bytes)], { type: img.type }), `rasm.${img.ext}`)
  }
  form.append(method === 'sendPhoto' ? 'caption' : 'text', message)

  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, { method: 'POST', body: form })
  if (res.ok) return json({ ok: true })
  console.error('bogcha', method, res.status, await res.text())
  // 403: odam botga hali /start bosmagan
  throw new HttpError(res.status === 403 ? 409 : 502, res.status === 403 ? 'start_bot' : 'telegram_error')
}
