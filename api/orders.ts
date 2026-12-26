import { randomUUID } from 'node:crypto'
import {
  FLAG, HttpError, adminIds, asCountry, check, db, decodeImage, escapeHtml, getPayments, handle, priceIn, json, money, readJson,
  requireUser, sendMessage, sendPhoto, shopOf, sizeList, str, type OrderRow, type ProductRow,
} from './_lib.js'

// Foydalanuvchining o'z buyurtmalari.
export const GET = handle(async (req) => {
  const user = requireUser(req)
  const orders = check(
    await db.from(shopOf(req).orders).select('*').eq('tg_user_id', user.id)
      .order('created_at', { ascending: false }).limit(50),
  )
  return json({ orders })
})

type Body = {
  items?: { id: number; qty: number; size?: string }[] // size faqat kiyim do'konida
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
  const shop = shopOf(req)
  const body = await readJson<Body>(req)
  const name = str(body.name, 100)
  const phone = str(body.phone, 30)
  const address = str(body.address, 300)
  const comment = str(body.comment, 500)
  if (!name || !phone || !address) throw new HttpError(400, 'missing_fields')
  // Admin karta raqamini kiritgan bo'lsa, to'lov cheki majburiy
  const country = asCountry(body.country)
  const payment = (await getPayments(shop))[country]
  if (payment.card_number && !body.receipt) throw new HttpError(400, 'receipt_required')
  const receipt = body.receipt ? decodeImage(body.receipt) : null

  // Kalit: mahsulot + o'lcham (asosiy do'konda o'lcham yo'q)
  const wanted = new Map<string, { id: number; size: string; qty: number }>()
  for (const it of (body.items ?? []).slice(0, 100)) {
    const qty = Math.floor(Number(it.qty))
    const size = shop.id === 'ilgak' ? str(it.size, 20) : ''
    if (Number.isInteger(it.id) && qty > 0 && qty <= 99) wanted.set(`${it.id}|${size}`, { id: it.id, size, qty })
  }
  if (!wanted.size) throw new HttpError(400, 'empty_cart')

  const products = check<ProductRow[]>(
    await db.from(shop.products).select('*').in('id', [...new Set([...wanted.values()].map((w) => w.id))]),
  )
  const items = [...wanted.values()].flatMap(({ id, size, qty }) => {
    const p = products.find((x) => x.id === id)
    if (!p || !p.in_stock || priceIn(p, country) === null) return []
    if (shop.id !== 'ilgak') return [{ id, name_uz: p.name_uz, name_ru: p.name_ru, price: priceIn(p, country)!, qty }]
    const sizes = sizeList(p.sizes)
    if (sizes.length ? !sizes.includes(size) : size) throw new HttpError(400, 'invalid_size')
    const mark = size ? ` (${size})` : ''
    return [{ id, size, name_uz: p.name_uz + mark, name_ru: p.name_ru + mark, price: priceIn(p, country)!, qty }]
  })
  if (!items.length) throw new HttpError(400, 'out_of_stock')
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)

  const order = check<OrderRow>(
    await db.from(shop.orders).insert({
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
    const path = `${shop.id === 'ilgak' ? 'ilgak-' : ''}${order.id}-${randomUUID()}.${receipt.ext}`
    const up = await db.storage.from('shop-receipts').upload(path, receipt.bytes, { contentType: receipt.type })
    if (up.error) console.error('receipt upload failed', up.error.message)
    else await db.from(shop.orders).update({ receipt_path: path }).eq('id', order.id)
  }

  const lines = items.map((i) => `• ${escapeHtml(i.name_uz)} × ${i.qty} = ${money(i.price * i.qty, country)}`).join('\n')
  const from = shop.label && ` ${shop.label}`
  const adminText =
    `🛒 <b>Yangi buyurtma #${order.id}</b>${from} ${FLAG[country]}\n\n${lines}\n\n<b>Jami: ${money(total, country)}</b>\n\n` +
    `👤 ${escapeHtml(name)}${user.username ? ` (@${escapeHtml(user.username)})` : ''}\n` +
    `📞 ${escapeHtml(phone)}\n📍 ${escapeHtml(address)}` +
    (comment ? `\n💬 ${escapeHtml(comment)}` : '') +
    (receipt ? "\n\n🧾 To'lov cheki ilova qilingan" : '')
  await Promise.all(adminIds().map((id) => (receipt ? sendPhoto(id, receipt, adminText) : sendMessage(id, adminText))))
  await sendMessage(
    user.id,
    `✅ Buyurtmangiz #${order.id}${from} qabul qilindi. Jami: ${money(total, country)}\n` +
      `✅ Ваш заказ #${order.id}${from} принят. Итого: ${money(total, country).replace("so'm", 'сум')}`,
  )

  return json({ order })
})
