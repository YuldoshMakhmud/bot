import { asCountry, check, db, handle, json, readJson, requireAdmin, shopOf, str, type PaymentSettings } from '../_lib.js'

// Admin bir davlatning to'lov kartasini o'zgartiradi.
export const PUT = handle(async (req) => {
  requireAdmin(req)
  const body = await readJson<{ country?: string; payment?: Partial<PaymentSettings> }>(req)
  const country = asCountry(body.country)
  const payment: PaymentSettings = {
    card_number: str(body.payment?.card_number, 40),
    card_type: str(body.payment?.card_type, 40),
    card_holder: str(body.payment?.card_holder, 80),
  }
  check(
    await db.from(shopOf(req).settings)
      .upsert({ key: `payment_${country}`, value: payment, updated_at: new Date().toISOString() })
      .select().single(),
  )
  return json({ country, payment })
})
