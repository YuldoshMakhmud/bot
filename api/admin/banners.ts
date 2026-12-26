import { HttpError, check, db, handle, json, readJson, requireAdmin, shopOf, str } from '../_lib.js'

type Body = {
  id?: number
  image_url?: string
  title_uz?: string
  title_ru?: string
  category_id?: number | null
  country?: string | null
  sort?: number
  active?: boolean
}

function clean(b: Body) {
  const row = {
    image_url: str(b.image_url, 1000),
    title_uz: str(b.title_uz, 120),
    title_ru: str(b.title_ru, 120),
    category_id: b.category_id ? Number(b.category_id) : null,
    country: b.country === 'uz' || b.country === 'kr' ? b.country : null,
    sort: Math.round(Number(b.sort) || 0),
    active: b.active !== false,
  }
  if (!row.image_url) throw new HttpError(400, 'image_required')
  return row
}

export const GET = handle(async (req) => {
  requireAdmin(req)
  return json({ banners: check(await db.from(shopOf(req).banners).select('*').order('sort').order('id', { ascending: false })) })
})

export const POST = handle(async (req) => {
  requireAdmin(req)
  return json({ banner: check(await db.from(shopOf(req).banners).insert(clean(await readJson<Body>(req))).select().single()) })
})

export const PUT = handle(async (req) => {
  requireAdmin(req)
  const body = await readJson<Body>(req)
  if (!body.id) throw new HttpError(400, 'missing_id')
  return json({ banner: check(await db.from(shopOf(req).banners).update(clean(body)).eq('id', body.id).select().single()) })
})

export const DELETE = handle(async (req) => {
  requireAdmin(req)
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) throw new HttpError(400, 'missing_id')
  check(await db.from(shopOf(req).banners).delete().eq('id', id))
  return json({ ok: true })
})
