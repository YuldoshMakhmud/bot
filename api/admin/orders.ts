import {
  HttpError, STATUSES, STATUS_TEXT, type Status, check, db, handle, json, readJson, requireAdmin,
  sendMessage, type OrderRow,
} from '../_lib.js'

export const GET = handle(async (req) => {
  requireAdmin(req)
  const status = new URL(req.url).searchParams.get('status')
  let q = db.from('shop_orders').select('*').order('created_at', { ascending: false }).limit(200)
  if (status && (STATUSES as readonly string[]).includes(status)) q = q.eq('status', status)
  return json({ orders: check(await q) })
})

// Buyurtma holatini o'zgartirish va mijozga xabar yuborish.
export const PATCH = handle(async (req) => {
  requireAdmin(req)
  const { id, status } = await readJson<{ id?: number; status?: Status }>(req)
  if (!id || !status || !STATUSES.includes(status)) throw new HttpError(400, 'invalid')
  const order = check<OrderRow>(await db.from('shop_orders').update({ status }).eq('id', id).select().single())
  await sendMessage(order.tg_user_id, `📦 #${order.id}: ${STATUS_TEXT[status]}`)
  return json({ order })
})
