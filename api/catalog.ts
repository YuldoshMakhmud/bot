import { check, db, handle, json, shopOf } from './_lib.js'

// Ochiq katalog: kategoriyalar, sotuvdagi mahsulotlar va faol bannerlar.
export const GET = handle(async (req) => {
  const shop = shopOf(req)
  const [categories, products, banners] = await Promise.all([
    db.from(shop.categories).select('*').order('sort').order('id'),
    db.from(shop.products).select('*').eq('in_stock', true).order('id', { ascending: shop.id === 'ilgak' }),
    db.from(shop.banners).select('*').eq('active', true).order('sort').order('id', { ascending: false }),
  ])
  return json({ categories: check(categories), products: check(products), banners: check(banners) })
})
