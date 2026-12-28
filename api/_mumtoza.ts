import { createHash, createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto'
import { db, decodeImage, HttpError, json, readJson, str } from './_lib.js'

// /mumtoza sahifasi (teri konsultatsiyasi): matnlar bazada, admin parol bilan kiradi.
// Alohida fayl emas, /api/settings?shop=mumtoza orqali ishlaydi (Vercel'da 12 ta funksiya chegarasi).
// mumtoza_settings: 'site' (matnlar), 'auth' (parol xeshi), 'guard:...' (noto'g'ri urinishlar).

const TABLE = 'mumtoza_settings'
const TOKEN_DAYS = 30
const MAX_FAILS = 10
const LOCK_MS = 15 * 60 * 1000

type Auth = { salt: string; hash: string }
type Guard = { fails: number; until: number }

export const isMumtoza = (req: Request) => new URL(req.url).searchParams.get('shop') === 'mumtoza'

async function read<T>(key: string): Promise<T | null> {
  const { data, error } = await db.from(TABLE).select('value').eq('key', key).maybeSingle()
  if (error) throw new Error(error.message)
  return (data?.value as T) ?? null
}

async function write(key: string, value: unknown) {
  const { error } = await db.from(TABLE).upsert({ key, value, updated_at: new Date().toISOString() })
  if (error) throw new Error(error.message)
}

const hashOf = (password: string, salt: string) => scryptSync(password, salt, 32)

function matches(password: string, auth: Auth | null) {
  return !!auth && timingSafeEqual(hashOf(password, auth.salt), Buffer.from(auth.hash, 'hex'))
}

/** Kirish belgisi: muddat + imzo. Parol almashsa, eski belgilar o'z-o'zidan bekor bo'ladi. */
const sign = (exp: number, auth: Auth) =>
  createHmac('sha256', `${auth.hash}:${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''}`).update(`mumtoza:${exp}`).digest('hex')

function issue(auth: Auth) {
  const exp = Date.now() + TOKEN_DAYS * 24 * 3600 * 1000
  return `${exp}.${sign(exp, auth)}`
}

async function requireToken(req: Request): Promise<Auth> {
  const [exp, sig] = (req.headers.get('authorization') ?? '').replace(/^Bearer /, '').split('.')
  const auth = await read<Auth>('auth')
  if (!auth || !sig || !(Number(exp) > Date.now())) throw new HttpError(401, 'unauthorized')
  const good = Buffer.from(sign(Number(exp), auth))
  const given = Buffer.from(sig)
  if (good.length !== given.length || !timingSafeEqual(good, given)) throw new HttpError(401, 'unauthorized')
  return auth
}

/** Parolni tekshiradi, bitta manzildan ketma-ket xato urinishlarni to'xtatadi. */
async function checkPassword(req: Request, password: string): Promise<Auth> {
  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0] ?? ''
  const key = `guard:${createHash('sha256').update(ip).digest('hex').slice(0, 24)}`
  const guard = await read<Guard>(key)
  if (guard && guard.fails >= MAX_FAILS && guard.until > Date.now()) throw new HttpError(429, 'too_many')
  const auth = await read<Auth>('auth')
  if (!matches(password, auth)) {
    const fails = guard && guard.until > Date.now() ? guard.fails + 1 : 1
    await write(key, { fails, until: Date.now() + LOCK_MS })
    throw new HttpError(401, 'wrong_password')
  }
  if (guard) await db.from(TABLE).delete().eq('key', key)
  return auth as Auth
}

const LIMITS = { brand: 40, brand2: 40, title: 160, lead: 500, offer: 80, price: 40, ask: 160, closeTitle: 160 } as const

/** Faqat ma'lum maydonlarni, uzunligi cheklangan holda oladi. */
function cleanSite(input: unknown) {
  const s = (input ?? {}) as Record<string, unknown>
  const out: Record<string, unknown> = {}
  for (const [k, max] of Object.entries(LIMITS)) out[k] = str(s[k], max)

  const telegram = str(s.telegram, 100).replace(/^(https?:\/\/)?t\.me\//i, '').replace(/^@/, '')
  if (!/^[a-z]\w{3,31}$/i.test(telegram)) throw new HttpError(400, 'bad_telegram')
  const group = str(s.group, 200)
  if (group && !/^https:\/\/t\.me\/[\w+/-]+$/.test(group)) throw new HttpError(400, 'bad_group')
  const instagram = str(s.instagram, 200).replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, '')
  if (instagram && !/^[\w.]{1,30}$/.test(instagram)) throw new HttpError(400, 'bad_instagram')
  const photo = str(s.photo, 400)
  if (photo && !photo.startsWith(`${process.env.SUPABASE_URL}/storage/v1/object/public/shop-products/mumtoza/`)) throw new HttpError(400, 'invalid_image')

  const steps = (Array.isArray(s.steps) ? s.steps : []).slice(0, 6).map((x) => ({ t: str(x?.t, 80), d: str(x?.d, 400) }))
  return { ...out, telegram, group, instagram, photo, steps }
}

export async function mumtozaGet() {
  return json({ site: (await read('site')) ?? {} })
}

export async function mumtozaPut(req: Request) {
  await requireToken(req)
  const site = cleanSite((await readJson<{ site?: unknown }>(req)).site)
  await write('site', site)
  return json({ site })
}

export async function mumtozaPost(req: Request) {
  const body = await readJson<{ action?: string; password?: unknown; next?: unknown; data?: unknown }>(req)
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : ''

  if (body.action === 'login') return json({ token: issue(await checkPassword(req, password)) })

  if (body.action === 'password') {
    await requireToken(req)
    await checkPassword(req, password)
    const next = typeof body.next === 'string' ? body.next.slice(0, 200) : ''
    if (next.length < 8) throw new HttpError(400, 'short_password')
    const salt = randomBytes(16).toString('hex')
    const auth = { salt, hash: hashOf(next, salt).toString('hex') }
    await write('auth', auth)
    return json({ token: issue(auth) })
  }

  if (body.action === 'photo') {
    await requireToken(req)
    const img = decodeImage(body.data)
    const path = `mumtoza/${randomUUID()}.${img.ext}`
    const { error } = await db.storage.from('shop-products').upload(path, img.bytes, { contentType: img.type })
    if (error) throw new Error(error.message)
    return json({ url: db.storage.from('shop-products').getPublicUrl(path).data.publicUrl })
  }

  throw new HttpError(400, 'bad_action')
}
