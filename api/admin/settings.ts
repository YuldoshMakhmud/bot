import { check, db, handle, json, readJson, requireAdmin, str, type PaymentSettings } from '../_lib.js'

// Admin to'lov kartasini o'zgartiradi.
export const PUT = handle(async (req) => {
  requireAdmin(req)
  const body = await readJson<{ payment?: Partial<PaymentSettings> }>(req)
  const payment: PaymentSettings = {
    card_number: str(body.payment?.card_number, 40),
    card_type: str(body.payment?.card_type, 30),
    card_holder: str(body.payment?.card_holder, 80),
  }
  check(
    await db.from('shop_settings')
      .upsert({ key: 'payment', value: payment, updated_at: new Date().toISOString() })
      .select().single(),
  )
  return json({ payment })
})
