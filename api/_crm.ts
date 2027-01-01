import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { type Crm, dayOf, evening, HELP, isCommand, type Lead, MAX, morning, run, type Stage, STAGES, type Task } from '../public/crm/miya.js'
import { db, escapeHtml, HttpError, json, readJson, requireUser, str } from './_lib.js'
import { appUrl, tgApi } from './bot.js'

// /crm: mijozlar bilan ishlash (CRM). Har bir Telegram foydalanuvchisining o'z CRM'i, crm_spaces jadvalida (supabase/crm.sql).
// Bitta ma'lumotni uch joydan boshqarish mumkin: sahifa (/crm), Telegram bot va WhatsApp. Buyruqlar ikkala chatda bir xil (`public/crm/miya.js`).
// Alohida fayl emas: /api/settings?shop=crm va /api/bot?wa=1 orqali ishlaydi (Vercel'da 12 ta funksiya chegarasi).

const TABLE = 'crm_spaces'
const H = 3600 * 1000
const DAY = 24 * H
const LINK_MS = DAY // WhatsApp'dan ochiladigan havola shuncha vaqt ishlaydi
const SRC = ['ig', 'tg', 'wa', 'call', 'ref', 'site']

type Row = {
  tg_id: number; data: Crm; rev: number; wa_phone: string | null; wa_code: string | null; wa_code_at: string | null
  wa_seen: string | null; sent_morning: string | null; sent_evening: string | null; seen_at: string
}

export const isCrm = (req: Request) => new URL(req.url).searchParams.get('shop') === 'crm'

// ---------- Kirish ----------

const sign = (s: string) =>
  createHmac('sha256', `crm:${process.env.TELEGRAM_BOT_TOKEN ?? ''}`).update(s).digest('hex').slice(0, 40)

/** WhatsApp'da mini app yo'q, shuning uchun sahifa imzoli havola bilan ochiladi. */
function linkKey(id: number) {
  const body = `${id}.${Date.now() + LINK_MS}`
  return `${body}.${sign(body)}`
}

function userId(req: Request): number {
  const auth = req.headers.get('authorization') ?? ''
  if (!auth.startsWith('crm ')) return requireUser(req).id
  const [id, exp, sig] = auth.slice(4).split('.')
  const good = Buffer.from(sign(`${id}.${exp}`))
  const given = Buffer.from(sig ?? '')
  if (good.length !== given.length || !timingSafeEqual(good, given) || !(Number(exp) > Date.now())) {
    throw new HttpError(401, 'unauthorized')
  }
  return Number(id)
}

// ---------- Tozalash ----------

const num = (v: unknown, max = 1e12) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)))
const ID = /^[\w-]{1,24}$/
const isDay = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const newId = () => randomBytes(6).toString('hex')

function cleanLead(v: unknown): Lead | null {
  const o = (v ?? {}) as Record<string, unknown>
  const n = str(o.n, 60)
  if (!ID.test(String(o.id)) || !n) return null
  return {
    id: String(o.id), n, ph: str(o.ph, 24).replace(/[^\d+]/g, ''), tg: str(o.tg, 40).replace(/[^\w]/g, ''),
    src: SRC.includes(o.src as string) ? (o.src as string) : 'call',
    stage: STAGES.includes(o.stage as Stage) ? (o.stage as Stage) : 'new',
    val: num(o.val), want: str(o.want, 160), own: str(o.own, 30), at: num(o.at, 1e13), mv: num(o.mv, 1e13),
    log: (Array.isArray(o.log) ? o.log : []).slice(-MAX.log).map((l) => ({ t: num(l?.t, 1e13), k: str(l?.k, 10), x: str(l?.x, 300) })),
    ...(o.demo ? { demo: true } : {}),
  }
}

function cleanTask(v: unknown): Task | null {
  const o = (v ?? {}) as Record<string, unknown>
  const x = str(o.x, 160)
  if (!ID.test(String(o.id)) || !x || !isDay(o.d)) return null
  return {
    id: String(o.id), x, d: o.d as string, h: /^\d{2}:\d{2}$/.test(String(o.h)) ? String(o.h) : '',
    lid: ID.test(String(o.lid)) ? String(o.lid) : '', done: num(o.done, 1e13), ...(o.demo ? { demo: true } : {}),
  }
}

const empty = (): Crm => ({ shop: '', til: 'uz', goal: 0, morning: true, evening: true, team: [], leads: [], tasks: [] })

/** Sahifa butun bazani emas, faqat o'zgargan yozuvlarni yuboradi. Botdan kelgan yozuvlar shunda yo'qolmaydi. */
function merge<T extends { id: string }>(list: T[], patch: unknown, clean: (v: unknown) => T | null, max: number) {
  if (!patch || typeof patch !== 'object') return list
  const map = new Map(list.map((x) => [x.id, x]))
  for (const [id, v] of Object.entries(patch as Record<string, unknown>).slice(0, max)) {
    if (v === null) { map.delete(id); continue }
    const c = clean({ ...(v as object), id })
    if (c) map.set(id, c)
  }
  if (map.size > max) throw new HttpError(413, 'too_many')
  return [...map.values()]
}

function applyPatch(d: Crm, b: Record<string, unknown>) {
  d.leads = merge(d.leads, b.leads, cleanLead, MAX.leads)
  d.tasks = merge(d.tasks, b.tasks, cleanTask, MAX.tasks)
  const s = (b.set ?? {}) as Record<string, unknown>
  if ('shop' in s) d.shop = str(s.shop, 40)
  if ('til' in s) d.til = s.til === 'ru' ? 'ru' : 'uz'
  if ('goal' in s) d.goal = num(s.goal)
  if ('morning' in s) d.morning = !!s.morning
  if ('evening' in s) d.evening = !!s.evening
  if (Array.isArray(s.team)) d.team = s.team.slice(0, 20).map((x) => str(x, 30)).filter(Boolean)
}

// ---------- Baza ----------

async function read(col: 'tg_id' | 'wa_phone' | 'wa_code', v: number | string): Promise<Row | null> {
  const { data, error } = await db.from(TABLE).select('*').eq(col, v).maybeSingle()
  if (error) throw new Error(error.message)
  return data as Row | null
}

async function set(id: number, v: Partial<Row>) {
  const { error } = await db.from(TABLE).update(v).eq('tg_id', id)
  if (error) throw new Error(error.message)
}

/** O'qiydi, o'zgartiradi, yozadi. Orada boshqa joydan yozilgan bo'lsa, qaytadan urinadi. */
async function change(id: number, fn: (d: Crm) => void): Promise<Row> {
  for (let i = 0; i < 5; i++) {
    const row = await read('tg_id', id)
    const d = { ...empty(), ...row?.data }
    fn(d)
    const now = new Date().toISOString()
    if (!row) {
      const { data, error } = await db.from(TABLE).insert({ tg_id: id, data: d }).select().maybeSingle()
      if (!error && data) return data as Row
      if (error && error.code !== '23505') throw new Error(error.message)
      continue
    }
    const { data, error } = await db.from(TABLE).update({ data: d, rev: row.rev + 1, seen_at: now, updated_at: now })
      .eq('tg_id', id).eq('rev', row.rev).select().maybeSingle()
    if (error) throw new Error(error.message)
    if (data) return data as Row
  }
  throw new HttpError(409, 'busy')
}

// ---------- Chatdagi buyruqlar (Telegram va WhatsApp uchun bir xil) ----------

/** Javob matni; tanish buyruq bo'lmasa null. */
async function command(row: Row, raw: string): Promise<string | null> {
  const first = run({ ...empty(), ...structuredClone(row.data) }, raw)
  if (!first?.changed) return first?.text ?? null
  let text = first.text
  await change(row.tg_id, (d) => { text = run(d, raw)?.text ?? text })
  return text
}

// ---------- Telegram ----------

const openBtn = (base: string, ru: boolean) => ({
  inline_keyboard: [[{ text: ru ? 'Открыть CRM' : 'CRM ni ochish', web_app: { url: `${base}/crm${ru ? '?til=ru' : ''}` } }]],
})

const sendTg = (base: string, id: number, text: string, ru: boolean) =>
  tgApi('sendMessage', { chat_id: id, parse_mode: 'HTML', text: escapeHtml(text).slice(0, 4000), reply_markup: openBtn(base, ru) })

/** Botdagi /crm va undan keyingi oddiy matnli buyruqlar. true = xabar shu yerda hal bo'ldi. */
export async function crmTelegram(base: string, chat: number, text: string, lang: string | undefined, start: boolean): Promise<boolean> {
  let row: Row | null = null
  try {
    row = await read('tg_id', chat)
  } catch (e) {
    console.error('crm read', e)
    if (!start) return false
  }
  const ru = row ? row.data.til === 'ru' : lang === 'ru'
  if (start) {
    await tgApi('sendMessage', {
      chat_id: chat,
      text: ru ? '📇 CRM: клиенты, продажи и задачи.\n\nКнопки отчёта и задач внизу.' : '📇 CRM: mijozlar, savdo va vazifalar.\n\nHisobot va vazifalar tugmalari pastda.',
      reply_markup: {
        keyboard: ru ? [['📊 Отчёт', '☀️ Сегодня', '❓ Помощь']] : [['📊 Hisobot', '☀️ Bugun', '❓ Yordam']],
        resize_keyboard: true, is_persistent: true,
      },
    })
    await sendTg(base, chat, ru ? 'Утром придёт план, вечером итоги дня.' : 'Ertalab reja, kechqurun kun yakuni shu yerga keladi.', ru)
    return true
  }
  if (!row) {
    if (!isCommand(text)) return false
    await sendTg(base, chat, ru ? 'Сначала откройте CRM.' : "Avval CRM ni bir marta oching.", ru)
    return true
  }
  const answer = await command(row, text).catch((e) => { console.error('crm command', e); return ru ? 'Не получилось, попробуйте ещё раз.' : "Bo'lmadi, yana bir bor urinib ko'ring." })
  if (answer === null) return false
  await sendTg(base, chat, answer, ru)
  return true
}

// ---------- WhatsApp (rasmiy Cloud API) ----------
// Vercel'da: WA_TOKEN, WA_PHONE_ID, WA_APP_SECRET, WA_VERIFY va WA_NUMBER (mijoz yozadigan raqam, faqat raqamlar).
// Kunlik xabar 24 soatlik oynadan tashqarida faqat tasdiqlangan shablon bilan ketadi: WA_TEMPLATE (ixtiyoriy).

const WA = () => ({
  token: process.env.WA_TOKEN ?? '', phone: process.env.WA_PHONE_ID ?? '', secret: process.env.WA_APP_SECRET ?? '',
  verify: process.env.WA_VERIFY ?? '', number: (process.env.WA_NUMBER ?? '').replace(/\D/g, ''), template: process.env.WA_TEMPLATE ?? '',
})
const waReady = () => { const w = WA(); return !!(w.token && w.phone && w.secret && w.number) }

async function waApi(to: string, body: object): Promise<boolean> {
  const w = WA()
  const res = await fetch(`https://graph.facebook.com/v26.0/${w.phone}/messages`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${w.token}` },
    body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, ...body }),
  })
  if (!res.ok) console.error('whatsapp', res.status, (await res.text()).slice(0, 500))
  return res.ok
}

async function sendWa(base: string, row: Row, text: string) {
  const ru = row.data.til === 'ru'
  const to = row.wa_phone as string
  const long = text.length > 1000 // tugmali xabar matni 1024 belgigacha
  if (long) await waApi(to, { type: 'text', text: { body: text.slice(0, 4000) } })
  return waApi(to, {
    type: 'interactive',
    interactive: {
      type: 'cta_url',
      body: { text: long ? (ru ? 'Подробнее в CRM' : 'Batafsil CRM da') : text },
      action: { name: 'cta_url', parameters: { display_text: ru ? 'Открыть CRM' : 'CRM ni ochish', url: `${base}/crm${ru ? '?til=ru' : ''}#k=${linkKey(row.tg_id)}` } },
    },
  })
}

export const isWa = (req: Request) => new URL(req.url).searchParams.get('wa') === '1'

/** Meta webhook manzilini tekshirishi uchun. */
export function waVerify(req: Request) {
  const q = new URL(req.url).searchParams
  const ok = WA().verify && q.get('hub.mode') === 'subscribe' && q.get('hub.verify_token') === WA().verify
  return ok ? new Response(q.get('hub.challenge') ?? '', { headers: { 'content-type': 'text/plain' } }) : json({ error: 'forbidden' }, 403)
}

export async function waPost(req: Request) {
  const raw = await req.text()
  const w = WA()
  const good = Buffer.from('sha256=' + createHmac('sha256', w.secret).update(raw).digest('hex'))
  const given = Buffer.from(req.headers.get('x-hub-signature-256') ?? '')
  if (!w.secret || good.length !== given.length || !timingSafeEqual(good, given)) return json({ ok: false }, 401)

  type Hook = { entry?: { changes?: { value?: { metadata?: { phone_number_id?: string }; messages?: { from: string; timestamp: string; type: string; text?: { body: string } }[] } }[] }[] }
  let hook: Hook
  try { hook = JSON.parse(raw) as Hook } catch { return json({ ok: false }, 400) }
  const base = appUrl(req)
  for (const c of (hook.entry ?? []).flatMap((e) => e.changes ?? [])) {
    if (c.value?.metadata?.phone_number_id !== w.phone) continue
    for (const m of c.value?.messages ?? []) {
      // Meta yetkaza olmagan xabarni keyin qayta yuboradi: eskisini ikkinchi marta bajarmaymiz
      if (m.type !== 'text' || !m.text || Date.now() / 1000 - Number(m.timestamp) > 600) continue
      try { await waMessage(base, m.from.replace(/\D/g, ''), m.text.body.trim()) } catch (e) { console.error('crm whatsapp', e) }
    }
  }
  return json({ ok: true })
}

async function waMessage(base: string, from: string, text: string) {
  const link = /^(?:ulash|подключить)\s+([a-z0-9]{8})$/i.exec(text)
  if (link) {
    const row = await read('wa_code', link[1].toUpperCase())
    if (!row || Date.now() - Date.parse(row.wa_code_at ?? '') > 15 * 60 * 1000) {
      await waApi(from, { type: 'text', text: { body: "Kod eskirgan. CRM sozlamasidan yangi kod oling.\nКод устарел. Получите новый в настройках CRM." } })
      return
    }
    await db.from(TABLE).update({ wa_phone: null }).eq('wa_phone', from)
    await set(row.tg_id, { wa_phone: from, wa_code: null, wa_code_at: null, wa_seen: new Date().toISOString() })
    await sendWa(base, { ...row, wa_phone: from }, (row.data.til === 'ru' ? '✅ WhatsApp подключён.\n\n' : '✅ WhatsApp ulandi.\n\n') + HELP[row.data.til])
    return
  }
  const row = await read('wa_phone', from)
  if (!row) {
    await waApi(from, { type: 'text', text: { body: "Bu raqam CRM ga ulanmagan. CRM sozlamasidagi «WhatsApp'ni ulash» tugmasini bosing.\nЭтот номер не подключён к CRM. Нажмите «Подключить WhatsApp» в настройках CRM." } })
    return
  }
  const now = new Date().toISOString()
  await set(row.tg_id, { wa_seen: now, seen_at: now })
  await sendWa(base, row, (await command(row, text)) ?? HELP[row.data.til])
}

// ---------- Kunlik xabarlar (Vercel Cron, vercel.json) ----------

const SKIP_AFTER = 14 * DAY // ikki hafta ochilmagan CRM ga xabar yuborilmaydi

/** Ertalab reja, kechqurun hisobot. Kuniga bir martadan ortiq ketmaydi, shuning uchun manzilni begona ochsa ham zarar yo'q. */
export async function crmCron(req: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) return json({ error: 'unauthorized' }, 401)
  const hour = new Date(Date.now() + 5 * H).getUTCHours() // Toshkent vaqti
  const kind = hour >= 7 && hour < 11 ? 'morning' : hour >= 19 && hour < 23 ? 'evening' : null
  if (!kind) return json({ ok: true, skipped: 'hour' })
  const col = kind === 'morning' ? 'sent_morning' : 'sent_evening'
  const day = dayOf()
  const { data, error } = await db.from(TABLE).select('*')
    .gte('seen_at', new Date(Date.now() - SKIP_AFTER).toISOString()).or(`${col}.is.null,${col}.lt.${day}`).limit(500)
  if (error) throw new Error(error.message)
  const base = appUrl(req)
  let sent = 0
  const one = async (row: Row) => {
    const d = { ...empty(), ...row.data }
    if (!d[kind]) return
    // Avval belgilaymiz: ikki marta ishga tushsa ham bitta xabar ketadi
    const { data: mine } = await db.from(TABLE).update({ [col]: day }).eq('tg_id', row.tg_id).or(`${col}.is.null,${col}.lt.${day}`).select('tg_id')
    if (!mine?.length) return
    const text = kind === 'morning' ? morning(d) : evening(d)
    const res = await sendTg(base, row.tg_id, text, d.til === 'ru')
    if (res.ok) sent++
    else console.error('crm daily', res.error_code, res.description)
    if (row.wa_phone && waReady()) await waDaily(base, { ...row, data: d }, text)
  }
  const rows = (data ?? []) as Row[]
  for (let i = 0; i < rows.length; i += 20) {
    await Promise.all(rows.slice(i, i + 20).map((r) => one(r).catch((e) => console.error('crm daily', e))))
  }
  return json({ ok: true, kind, sent })
}

async function waDaily(base: string, row: Row, text: string) {
  if (row.wa_seen && Date.now() - Date.parse(row.wa_seen) < 23.5 * H) return sendWa(base, row, text)
  const { template } = WA()
  if (!template) return false
  // Shablonda bitta {{1}} bor. Shablon ichida qator tashlab bo'lmaydi.
  return waApi(row.wa_phone as string, {
    type: 'template',
    template: { name: template, language: { code: row.data.til }, components: [{ type: 'body', parameters: [{ type: 'text', text: text.replace(/\s*\n+\s*/g, ' | ').slice(0, 900) }] }] },
  })
}

// ---------- Sahifa uchun API ----------

const view = (row: Row | null) => ({
  data: row?.data ?? null, rev: row?.rev ?? 0,
  wa: { ready: waReady(), phone: row?.wa_phone ? `…${row.wa_phone.slice(-4)}` : '' },
})

export async function crmGet(req: Request) {
  const id = userId(req)
  const row = await read('tg_id', id)
  if (row) await set(id, { seen_at: new Date().toISOString() })
  return json(view(row))
}

export async function crmPost(req: Request) {
  const id = userId(req)
  const b = await readJson<Record<string, unknown>>(req)

  if (b.do === 'send') {
    const row = await read('tg_id', id)
    if (!row) throw new HttpError(404, 'not_found')
    const d = { ...empty(), ...row.data }
    const res = await sendTg(appUrl(req), id, b.kind === 'morning' ? morning(d) : evening(d), d.til === 'ru')
    if (!res.ok) throw new HttpError(res.error_code === 403 ? 409 : 502, res.error_code === 403 ? 'start_bot' : 'telegram_error')
    return json({ ok: true })
  }
  if (b.do === 'wa_code') {
    if (!waReady()) throw new HttpError(409, 'wa_off')
    const code = [...randomBytes(8)].map((x) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 32]).join('')
    await set(id, { wa_code: code, wa_code_at: new Date().toISOString() })
    return json({ code, number: WA().number })
  }
  if (b.do === 'wa_off') {
    await set(id, { wa_phone: null, wa_seen: null })
    return json(view(await read('tg_id', id)))
  }
  return json(view(await change(id, (d) => applyPatch(d, b))))
}
