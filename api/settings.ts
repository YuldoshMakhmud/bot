import { getPayments, handle, HttpError, json, shopOf } from './_lib.js'
import { bogchaPost, isBogcha } from './_bogcha.js'
import { isKlinika, klinikaPost } from './_klinika.js'
import { isKosmetika, kosmetikaPost } from './_kosmetika.js'
import { isSadaf, sadafPost } from './_sadaf.js'
import { isUz, uzPost } from './_uz.js'
import { isMumtoza, mumtozaGet, mumtozaPost, mumtozaPut } from './_mumtoza.js'

// Ochiq sozlamalar: har davlat uchun to'lov kartasi (checkout sahifasida ko'rsatiladi).
// ?shop=mumtoza bo'lsa, konsultatsiya sahifasining matnlari va admini (_mumtoza.ts).
// ?shop=bogcha bo'lsa, bog'cha namunasidan o'ziga xabar yuborish (_bogcha.ts).
// ?shop=uz bo'lsa, O'zbekiston namunasidan (/uz) o'ziga xabar yuborish (_uz.ts).
// ?shop=klinika bo'lsa, klinika namunasidan (/klinika) o'ziga xabar yuborish (_klinika.ts).
// ?shop=kosmetika bo'lsa, kosmetika namunasidan (/kosmetika) o'ziga xabar yuborish (_kosmetika.ts).
// ?shop=sadaf bo'lsa, Sadaf Sut namunasidan (/sadaf-dokon) o'ziga xabar yuborish (_sadaf.ts).
export const GET = handle(async (req) =>
  isMumtoza(req) ? mumtozaGet() : json({ payments: await getPayments(shopOf(req)) }),
)

export const POST = handle(async (req) => {
  if (isBogcha(req)) return bogchaPost(req)
  if (isUz(req)) return uzPost(req)
  if (isKlinika(req)) return klinikaPost(req)
  if (isKosmetika(req)) return kosmetikaPost(req)
  if (isSadaf(req)) return sadafPost(req)
  if (!isMumtoza(req)) throw new HttpError(404, 'not_found')
  return mumtozaPost(req)
})

export const PUT = handle(async (req) => {
  if (!isMumtoza(req)) throw new HttpError(404, 'not_found')
  return mumtozaPut(req)
})
