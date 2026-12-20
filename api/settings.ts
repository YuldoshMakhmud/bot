import { getPayments, handle, json } from './_lib.js'

// Ochiq sozlamalar: har davlat uchun to'lov kartasi (checkout sahifasida ko'rsatiladi).
export const GET = handle(async () => json({ payments: await getPayments() }))
