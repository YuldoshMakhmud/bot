import { getPayment, handle, json } from './_lib.js'

// Ochiq sozlamalar: to'lov kartasi (checkout sahifasida ko'rsatiladi).
export const GET = handle(async () => json({ payment: await getPayment() }))
