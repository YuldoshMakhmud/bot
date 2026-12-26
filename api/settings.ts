import { getPayments, handle, json, shopOf } from './_lib.js'

// Ochiq sozlamalar: har davlat uchun to'lov kartasi (checkout sahifasida ko'rsatiladi).
export const GET = handle(async (req) => json({ payments: await getPayments(shopOf(req)) }))
