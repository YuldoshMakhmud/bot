import { createHmac, timingSafeEqual } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? ''

export const db = createClient(
  process.env.SUPABASE_URL ?? '',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
  { auth: { persistSession: false } },
)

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

export function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

export function money(n: number) {
  return `${Math.round(n).toLocaleString('ru-RU')} so'm`
}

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

export type OrderRow = { id: number; tg_user_id: number; status: string; total: number }
export type ProductRow = { id: number; name_uz: string; name_ru: string; price: number; in_stock: boolean }

export const STATUSES = ['new', 'confirmed', 'delivering', 'done', 'cancelled'] as const
export type Status = (typeof STATUSES)[number]

export const STATUS_TEXT: Record<Status, string> = {
  new: 'Yangi / Новый',
  confirmed: 'Tasdiqlandi / Подтверждён',
  delivering: 'Yetkazilmoqda / В доставке',
  done: 'Yetkazildi / Доставлен',
  cancelled: 'Bekor qilindi / Отменён',
}
