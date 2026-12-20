import { check, db, handle, json } from './_lib.js'

// Ochiq katalog: kategoriyalar, sotuvdagi mahsulotlar va faol bannerlar.
export const GET = handle(async () => {
  const [categories, products, banners] = await Promise.all([
    db.from('shop_categories').select('*').order('sort').order('id'),
    db.from('shop_products').select('*').eq('in_stock', true).order('id', { ascending: false }),
    db.from('shop_banners').select('*').eq('active', true).order('sort').order('id', { ascending: false }),
  ])
  return json({ categories: check(categories), products: check(products), banners: check(banners) })
})
