import { randomUUID } from 'node:crypto'
import {
  FLAG, HttpError, adminIds, asCountry, check, db, decodeImage, escapeHtml, getPayments, handle, priceIn, json, money, readJson,
  requireUser, sendMessage, sendPhoto, str, type OrderRow, type ProductRow,
} from './_lib.js'

// Foydalanuvchining o'z buyurtmalari.
export const GET = handle(async (req) => {
  const user = requireUser(req)
  const orders = check(
    await db.from('shop_orders').select('*').eq('tg_user_id', user.id)
      .order('created_at', { ascending: false }).limit(50),
  )
  return json({ orders })
})

type Body = {
  items?: { id: number; qty: number }[]
  name?: string
  phone?: string
  address?: string
  comment?: string
  receipt?: string // to'lov cheki rasmi (data URL)
  country?: string
}

// Yangi buyurtma. Narxlar bazadan olinadi (mijoz narxni o'zgartira olmaydi).
export const POST = handle(async (req) => {
  const user = requireUser(req)
  const body = await readJson<Body>(req)
  const name = str(body.name, 100)
  const phone = str(body.phone, 30)
  const address = str(body.address, 300)
  const comment = str(body.comment, 500)
  if (!name || !phone || !address) throw new HttpError(400, 'missing_fields')
  // Admin karta raqamini kiritgan bo'lsa, to'lov cheki majburiy
  const country = asCountry(body.country)
  const payment = (await getPayments())[country]
  if (payment.card_number && !body.receipt) throw new HttpError(400, 'receipt_required')
  const receipt = body.receipt ? decodeImage(body.receipt) : null

  const wanted = new Map<number, number>()
  for (const it of body.items ?? []) {
    const qty = Math.floor(Number(it.qty))
    if (Number.isInteger(it.id) && qty > 0 && qty <= 99) wanted.set(it.id, qty)
  }
  if (!wanted.size) throw new HttpError(400, 'empty_cart')

  const products = check<ProductRow[]>(
    await db.from('shop_products').select('id,name_uz,name_ru,price,price_kr,in_stock').in('id', [...wanted.keys()]),
  )
  const items = products
    .filter((p) => p.in_stock && priceIn(p, country) !== null)
    .map((p) => ({ id: p.id, name_uz: p.name_uz, name_ru: p.name_ru, price: priceIn(p, country)!, qty: wanted.get(p.id)! }))
  if (!items.length) throw new HttpError(400, 'out_of_stock')
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)

  const order = check<OrderRow>(
    await db.from('shop_orders').insert({
      tg_user_id: user.id,
      tg_username: user.username ?? null,
      customer_name: name,
      phone,
      address,
      comment,
      items,
      total,
      country,
    }).select().single(),
  )

  if (receipt) {
    const path = `${order.id}-${randomUUID()}.${receipt.ext}`
    const up = await db.storage.from('shop-receipts').upload(path, receipt.bytes, { contentType: receipt.type })
    if (up.error) console.error('receipt upload failed', up.error.message)
    else await db.from('shop_orders').update({ receipt_path: path }).eq('id', order.id)
  }

  const lines = items.map((i) => `• ${escapeHtml(i.name_uz)} × ${i.qty} = ${money(i.price * i.qty, country)}`).join('\n')
  const adminText =
    `🛒 <b>Yangi buyurtma #${order.id}</b> ${FLAG[country]}\n\n${lines}\n\n<b>Jami: ${money(total, country)}</b>\n\n` +
    `👤 ${escapeHtml(name)}${user.username ? ` (@${escapeHtml(user.username)})` : ''}\n` +
    `📞 ${escapeHtml(phone)}\n📍 ${escapeHtml(address)}` +
    (comment ? `\n💬 ${escapeHtml(comment)}` : '') +
    (receipt ? "\n\n🧾 To'lov cheki ilova qilingan" : '')
  await Promise.all(adminIds().map((id) => (receipt ? sendPhoto(id, receipt, adminText) : sendMessage(id, adminText))))
  await sendMessage(
    user.id,
    `✅ Buyurtmangiz #${order.id} qabul qilindi. Jami: ${money(total, country)}\n` +
      `✅ Ваш заказ #${order.id} принят. Итого: ${money(total, country).replace("so'm", 'сум')}`,
  )

  return json({ order })
})
