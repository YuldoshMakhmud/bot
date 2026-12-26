import { HttpError, check, db, handle, json, readJson, requireAdmin, shopOf, str } from '../_lib.js'

type Body = { id?: number; name_uz?: string; name_ru?: string; sort?: number }

function clean(b: Body) {
  const row = { name_uz: str(b.name_uz, 80), name_ru: str(b.name_ru, 80), sort: Math.round(Number(b.sort) || 0) }
  if (!row.name_uz || !row.name_ru) throw new HttpError(400, 'invalid_category')
  return row
}

export const POST = handle(async (req) => {
  requireAdmin(req)
  const row = clean(await readJson<Body>(req))
  return json({ category: check(await db.from(shopOf(req).categories).insert(row).select().single()) })
})

export const PUT = handle(async (req) => {
  requireAdmin(req)
  const body = await readJson<Body>(req)
  if (!body.id) throw new HttpError(400, 'missing_id')
  return json({ category: check(await db.from(shopOf(req).categories).update(clean(body)).eq('id', body.id).select().single()) })
})

export const DELETE = handle(async (req) => {
  requireAdmin(req)
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) throw new HttpError(400, 'missing_id')
  check(await db.from(shopOf(req).categories).delete().eq('id', id))
  return json({ ok: true })
})
