import {
  HttpError, STATUSES, STATUS_TEXT, type Status, check, db, handle, json, readJson, requireAdmin,
  sendMessage, shopOf, type OrderRow,
} from '../_lib.js'

export const GET = handle(async (req) => {
  requireAdmin(req)
  const status = new URL(req.url).searchParams.get('status')
  let q = db.from(shopOf(req).orders).select('*').order('created_at', { ascending: false }).limit(200)
  if (status && (STATUSES as readonly string[]).includes(status)) q = q.eq('status', status)
  const orders = check<OrderRow[]>(await q)
  // Chek rasmlari yopiq bucket'da: admin uchun 1 soatlik havola
  const paths = orders.map((o) => o.receipt_path).filter((p): p is string => !!p)
  const urls = new Map<string, string>()
  if (paths.length) {
    const { data } = await db.storage.from('shop-receipts').createSignedUrls(paths, 3600)
    for (const d of data ?? []) if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl)
  }
  return json({
    orders: orders.map(({ receipt_path, ...o }) => ({ ...o, receipt_url: receipt_path ? urls.get(receipt_path) ?? null : null })),
  })
})

// Buyurtma holatini o'zgartirish va mijozga xabar yuborish.
export const PATCH = handle(async (req) => {
  requireAdmin(req)
  const { id, status } = await readJson<{ id?: number; status?: Status }>(req)
  if (!id || !status || !STATUSES.includes(status)) throw new HttpError(400, 'invalid')
  const order = check<OrderRow>(await db.from(shopOf(req).orders).update({ status }).eq('id', id).select().single())
  const { label } = shopOf(req)
  await sendMessage(order.tg_user_id, `📦 #${order.id}${label && ` ${label}`}: ${STATUS_TEXT[status]}`)
  return json({ order })
})
