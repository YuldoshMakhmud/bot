import { HttpError, check, db, handle, json, readJson, requireAdmin, shopOf, sizeList, str, type Shop } from '../_lib.js'

type Body = {
  id?: number
  category_id?: number | null
  name_uz?: string
  name_ru?: string
  description_uz?: string
  description_ru?: string
  price?: number | null
  price_kr?: number | null
  image_url?: string | null
  in_stock?: boolean
  is_top?: boolean
  is_new?: boolean
  old_price?: number | null
  old_price_kr?: number | null
  // Faqat kiyim do'konida
  color_uz?: string
  color_ru?: string
  sizes?: string
}

/** Bo'sh yoki noto'g'ri narx = shu davlatda sotilmaydi. */
function optPrice(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = Math.round(Number(v))
  return Number.isFinite(n) && n >= 0 ? n : null
}

function clean(b: Body, shop: Shop) {
  const row = {
    category_id: b.category_id ? Number(b.category_id) : null,
    name_uz: str(b.name_uz, 120),
    name_ru: str(b.name_ru, 120),
    description_uz: str(b.description_uz, 2000),
    description_ru: str(b.description_ru, 2000),
    price: optPrice(b.price),
    price_kr: optPrice(b.price_kr),
    image_url: str(b.image_url, 1000) || null,
    in_stock: b.in_stock !== false,
    is_top: b.is_top === true,
    is_new: b.is_new === true,
    old_price: optPrice(b.old_price),
    old_price_kr: optPrice(b.old_price_kr),
  }
  // Eski narx hozirgidan katta bo'lsagina chegirma hisoblanadi
  if (row.old_price !== null && (row.price === null || row.old_price <= row.price)) row.old_price = null
  if (row.old_price_kr !== null && (row.price_kr === null || row.old_price_kr <= row.price_kr)) row.old_price_kr = null
  // Kamida bitta davlatda narx bo'lishi kerak
  if (!row.name_uz || !row.name_ru || (row.price === null && row.price_kr === null)) throw new HttpError(400, 'invalid_product')
  if (shop.id === 'ilgak') {
    return { ...row, color_uz: str(b.color_uz, 40), color_ru: str(b.color_ru, 40), sizes: sizeList(str(b.sizes, 200)).join(',') }
  }
  return row
}

// Admin uchun barcha mahsulotlar (sotuvda bo'lmaganlari ham).
export const GET = handle(async (req) => {
  requireAdmin(req)
  return json({ products: check(await db.from(shopOf(req).products).select('*').order('id', { ascending: false })) })
})

export const POST = handle(async (req) => {
  requireAdmin(req)
  const row = clean(await readJson<Body>(req), shopOf(req))
  return json({ product: check(await db.from(shopOf(req).products).insert(row).select().single()) })
})

export const PUT = handle(async (req) => {
  requireAdmin(req)
  const body = await readJson<Body>(req)
  if (!body.id) throw new HttpError(400, 'missing_id')
  const row = clean(body, shopOf(req))
  return json({ product: check(await db.from(shopOf(req).products).update(row).eq('id', body.id).select().single()) })
})

export const DELETE = handle(async (req) => {
  requireAdmin(req)
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) throw new HttpError(400, 'missing_id')
  check(await db.from(shopOf(req).products).delete().eq('id', id))
  return json({ ok: true })
})
