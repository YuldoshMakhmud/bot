import { check, db, handle, json } from './_lib.js'

// Ochiq katalog: kategoriyalar va sotuvdagi mahsulotlar.
export const GET = handle(async () => {
  const [categories, products] = await Promise.all([
    db.from('shop_categories').select('*').order('sort').order('id'),
    db.from('shop_products').select('*').eq('in_stock', true).order('id', { ascending: false }),
  ])
  return json({ categories: check(categories), products: check(products) })
})
