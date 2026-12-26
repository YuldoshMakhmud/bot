import { createHmac, timingSafeEqual } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? ''

export const db = createClient(
  process.env.SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  { auth: { persistSession: false } },
)

// Bitta server ikkita do'konga xizmat qiladi, lekin har birining jadvallari alohida.
// So'rovda ?shop=ilgak bo'lsa kiyim do'koni (/ilgak), bo'lmasa asosiy mini app.
export type Shop = {
  id: 'main' | 'ilgak'
  label: string // admin xabarlarida qaysi do'kon ekani
  products: string
  categories: string
  orders: string
  banners: string
  settings: string
}

const SHOPS: Record<Shop['id'], Shop> = {
  main: {
    id: 'main', label: '', products: 'shop_products', categories: 'shop_categories',
    orders: 'shop_orders', banners: 'shop_banners', settings: 'shop_settings',
  },
  ilgak: {
    id: 'ilgak', label: 'ILGAK/06', products: 'ilgak_products', categories: 'ilgak_categories',
    orders: 'ilgak_orders', banners: 'ilgak_banners', settings: 'ilgak_settings',
  },
}

export function shopOf(req: Request): Shop {
  return new URL(req.url).searchParams.get('shop') === 'ilgak' ? SHOPS.ilgak : SHOPS.main
}

export type TgUser = {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
}

export function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/** Xatolarni bitta joyda JSON javobga aylantiradi. */
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await fn(req)
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status)
      console.error(e)
      return json({ error: 'server_error' }, 500)
    }
  }
}

/**
 * Telegram initData imzosini tekshiradi:
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyInitData(initData: string, maxAgeSec = 24 * 3600): TgUser | null {
  if (!initData || !BOT_TOKEN) return null
  const params = new URLSearchParams(initData)
  const hash = params.get('hash')
  if (!hash) return null
  params.delete('hash')
  const dataCheckString = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n')
  const secret = createHmac('sha256', 'WebAppData').update(BOT_TOKEN).digest()
  const calc = createHmac('sha256', secret).update(dataCheckString).digest()
  const given = Buffer.from(hash, 'hex')
  if (given.length !== calc.length || !timingSafeEqual(given, calc)) return null
  const authDate = Number(params.get('auth_date'))
  if (!authDate || Date.now() / 1000 - authDate > maxAgeSec) return null
  try {
    return JSON.parse(params.get('user') ?? '') as TgUser
  } catch {
    return null
  }
}

export function requireUser(req: Request): TgUser {
  const auth = req.headers.get('authorization') ?? ''
  const user = verifyInitData(auth.startsWith('tma ') ? auth.slice(4) : '')
  if (!user) throw new HttpError(401, 'unauthorized')
  return user
}

export function adminIds(): number[] {
  return (process.env.ADMIN_IDS ?? '')
    .split(/[\s,]+/)
    .map(Number)
    .filter(Boolean)
}

export function isAdmin(user: TgUser) {
  return adminIds().includes(user.id)
}

export function requireAdmin(req: Request): TgUser {
  const user = requireUser(req)
  if (!isAdmin(user)) throw new HttpError(403, 'forbidden')
  return user
}

export async function sendMessage(chatId: number, text: string) {
  if (!BOT_TOKEN) return
  try {
    await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    })
  } catch (e) {
    console.error('telegram sendMessage failed', e)
  }
}

export type PaymentSettings = { card_number: string; card_type: string; card_holder: string }

export const EMPTY_PAYMENT: PaymentSettings = { card_number: '', card_type: '', card_holder: '' }

export const COUNTRIES = ['uz', 'kr'] as const
export type Country = (typeof COUNTRIES)[number]

export function asCountry(v: unknown): Country {
  return v === 'kr' ? 'kr' : 'uz'
}

/** Mahsulotning shu davlatdagi narxi (null = u yerda sotilmaydi). */
export function priceIn(p: { price: number | null; price_kr: number | null }, c: Country) {
  return c === 'kr' ? p.price_kr : p.price
}

export async function getPayments(shop: Shop): Promise<Record<Country, PaymentSettings>> {
  const { data, error } = await db.from(shop.settings).select('key,value').in('key', ['payment_uz', 'payment_kr'])
  if (error) throw new Error(error.message)
  const get = (k: string) => ({ ...EMPTY_PAYMENT, ...((data?.find((r) => r.key === k)?.value as Partial<PaymentSettings>) ?? {}) })
  return { uz: get('payment_uz'), kr: get('payment_kr') }
}

/** data:image/...;base64 ni baytlarga aylantiradi (3 MB gacha). */
export function decodeImage(data: unknown): { bytes: Buffer; ext: string; type: string } {
  const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(typeof data === 'string' ? data : '')
  if (!m) throw new HttpError(400, 'invalid_image')
  const bytes = Buffer.from(m[2], 'base64')
  if (bytes.length > 3 * 1024 * 1024) throw new HttpError(413, 'too_large')
  return { bytes, ext: m[1] === 'jpeg' ? 'jpg' : m[1], type: `image/${m[1]}` }
}

export async function sendPhoto(chatId: number, photo: { bytes: Buffer; type: string; ext: string }, caption: string) {
  if (!BOT_TOKEN) return
  try {
    const form = new FormData()
    form.append('chat_id', String(chatId))
    form.append('caption', caption.slice(0, 1024))
    form.append('parse_mode', 'HTML')
    form.append('photo', new Blob([new Uint8Array(photo.bytes)], { type: photo.type }), `receipt.${photo.ext}`)
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, { method: 'POST', body: form })
    if (!res.ok) throw new Error(await res.text())
  } catch (e) {
    console.error('telegram sendPhoto failed', e)
    await sendMessage(chatId, caption)
  }
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function money(n: number, c: Country = 'uz') {
  const v = Math.round(n).toLocaleString('ru-RU')
  return c === 'kr' ? `${v} ₩` : `${v} so'm`
}

export const FLAG: Record<Country, string> = { uz: '🇺🇿', kr: '🇰🇷' }

export async function readJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T
  } catch {
    throw new HttpError(400, 'bad_json')
  }
}

export function str(v: unknown, max = 500): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

// Supabase javobini tekshiradi: xato bo'lsa tashlaydi, bo'lmasa ma'lumotni qaytaradi.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function check<R = any>(res: { data: unknown; error: { message: string } | null }): R {
  if (res.error) throw new Error(res.error.message)
  if (res.data === null) throw new HttpError(404, 'not_found')
  return res.data as R
}

/** "S, M, L" -> ['S', 'M', 'L'] */
export function sizeList(v: string | undefined): string[] {
  return (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)
}

export type OrderRow = { id: number; tg_user_id: number; status: string; total: number; receipt_path: string | null; country: string }
export type ProductRow = { id: number; name_uz: string; name_ru: string; price: number | null; price_kr: number | null; in_stock: boolean; sizes?: string }

export const STATUSES = ['new', 'confirmed', 'delivering', 'done', 'cancelled'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_TEXT: Record<Status, string> = {
  new: 'Yangi / Новый',
  confirmed: 'Tasdiqlandi / Подтверждён',
  delivering: 'Yetkazilmoqda / В доставке',
  done: 'Yetkazildi / Доставлен',
  cancelled: 'Bekor qilindi / Отменён',
}
