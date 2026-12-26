// DEMO rejim: `npm run build:demo`. Server va Telegram'siz, namunaviy ma'lumotlar bilan ishlaydi.
// Oddiy build'da bu fayl hech narsa qilmaydi.

if (import.meta.env.VITE_DEMO) {
  // Sandbox ichida localStorage xato berishi mumkin
  try {
    localStorage.getItem('x')
  } catch {
    const m = new Map<string, string>()
    Object.defineProperty(window, 'localStorage', {
      value: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v), removeItem: (k: string) => m.delete(k) },
    })
  }

  const noop = () => {}
  window.Telegram = {
    WebApp: {
      initData: 'demo',
      initDataUnsafe: { user: { id: 1, first_name: 'Mahmud', username: 'demo' } },
      colorScheme: 'light',
      ready: noop,
      expand: noop,
      close: noop,
    },
  }

  const art = (bg: string, fg: string, shape: string) =>
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/>` +
        `<g fill="${fg}">${shape}</g></svg>`,
    )
  const shoe = '<path d="M60 250c0-30 20-60 40-70l40-10 30 30c20 15 60 20 90 20 50 0 80 15 80 40v20H60z"/><rect x="60" y="275" width="280" height="22" rx="10" opacity=".6"/>'
  const shirt = '<path d="M130 100l-70 40 25 55 35-15v130h160V180l35 15 25-55-70-40c-10 25-40 35-70 35s-60-10-70-35z"/>'
  const bag = '<rect x="100" y="150" width="200" height="170" rx="24"/><path d="M150 150v-30a50 50 0 0 1 100 0v30" fill="none" stroke="currentColor" stroke-width="16"/>'
  const cap = '<path d="M90 230a110 100 0 0 1 220 0z"/><rect x="190" y="220" width="160" height="22" rx="11"/>'
  const watch = '<rect x="170" y="80" width="60" height="240" rx="20" opacity=".6"/><circle cx="200" cy="200" r="70"/>'

  const categories = [
    { id: 1, name_uz: 'Poyabzal', name_ru: 'Обувь', sort: 0 },
    { id: 2, name_uz: 'Kiyim', name_ru: 'Одежда', sort: 1 },
    { id: 3, name_uz: 'Aksessuar', name_ru: 'Аксессуары', sort: 2 },
  ]
  const P = (id: number, category_id: number, name_uz: string, name_ru: string, price: number | null, image_url: string, d_uz: string, d_ru: string, price_kr: number | null = price === null ? null : Math.round(price / 9.6 / 100) * 100) => ({
    id, category_id, name_uz, name_ru, price, price_kr, image_url, in_stock: true, description_uz: d_uz, description_ru: d_ru,
  })
  const products = [
    P(1, 1, 'Krossovka Runner', 'Кроссовки Runner', 459000, art('#f2f2f4', '#ff6a13', shoe), "Yengil va qulay yugurish krossovkasi. O'lchamlar: 39–45.", 'Лёгкие и удобные беговые кроссовки. Размеры: 39–45.'),
    P(2, 1, 'Krossovka Classic', 'Кроссовки Classic', 389000, art('#f2f2f4', '#121212', shoe), 'Har kunlik klassik model.', 'Классическая модель на каждый день.'),
    P(3, 2, 'Paxta futbolka', 'Хлопковая футболка', 129000, art('#f2f2f4', '#4f7cff', shirt), "100% paxta. O'lchamlar S–XL.", '100% хлопок. Размеры S–XL.'),
    P(4, 3, 'Ryukzak City', 'Рюкзак City', 279000, art('#f2f2f4', '#2f9e6e', bag), 'Noutbuk uchun bo‘limi bor.', 'С отделением для ноутбука.'),
    P(5, 3, 'Kepka Sport', 'Кепка Sport', 89000, art('#f2f2f4', '#e5484d', cap), '', ''),
    P(6, 3, 'Soat Smart', 'Часы Smart', null, art('#f2f2f4', '#121212', watch), "Qadam, yurak urishi va uyqu nazorati. Faqat Koreyada.", 'Шаги, пульс и контроль сна. Только в Корее.', 79000),
  ]
  // Top / Yangi / Chegirma belgilari namunasi
  Object.assign(products[0], { is_top: true, old_price: 559000, old_price_kr: 58000 })
  Object.assign(products[1], { is_top: true })
  Object.assign(products[2], { is_new: true, old_price: 159000 })
  Object.assign(products[5], { is_new: true })
  type Order = Record<string, unknown> & { id: number; status: string }
  const orders: Order[] = [
    {
      id: 12, tg_user_id: 1, tg_username: 'demo', customer_name: 'Mahmud', phone: '+998 90 123 45 67',
      address: 'Toshkent, Chilonzor 5', comment: '', total: 258000, status: 'delivering',
      items: [{ id: 3, name_uz: 'Paxta futbolka', name_ru: 'Хлопковая футболка', price: 129000, qty: 2 }],
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ]
  let nextId = 13
  const bannerArt = (c1: string, c2: string, shape: string) =>
    'data:image/svg+xml,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
      `<rect width="800" height="400" fill="url(#g)"/><g transform="translate(400 20) scale(.9)" fill="#fff" opacity=".9">${shape}</g></svg>`)
  const banners: Record<string, unknown>[] = [
    { id: 1, image_url: bannerArt('#ff8a3d', '#ff5a00', shoe), title_uz: 'Yangi krossovkalar −20%', title_ru: 'Новые кроссовки −20%', category_id: 1, country: null, sort: 0, active: true },
    { id: 2, image_url: bannerArt('#4f7cff', '#2747c9', shirt), title_uz: 'Qishki kolleksiya', title_ru: 'Зимняя коллекция', category_id: 2, country: null, sort: 1, active: true },
    { id: 3, image_url: bannerArt('#2f9e6e', '#11744b', bag), title_uz: 'Koreyaga tez yetkazish', title_ru: 'Быстрая доставка по Корее', category_id: 3, country: 'kr', sort: 2, active: true },
  ]
  const payments: Record<string, unknown> = {
    uz: { card_number: '8600 1234 5678 9012', card_type: 'UZCARD', card_holder: 'Mahmud Y.' },
    kr: { card_number: '508-1329-6462-8', card_type: 'Daegu Bank', card_holder: 'Yuldoshev' },
  }

  const realFetch = window.fetch.bind(window)
  window.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, location.href)
    if (!url.pathname.startsWith('/api/')) return realFetch(input, init)
    const method = init?.method ?? 'GET'
    const body = init?.body ? JSON.parse(String(init.body)) : {}
    const ok = (d: unknown) => new Response(JSON.stringify(d), { headers: { 'content-type': 'application/json' } })
    await new Promise((r) => setTimeout(r, 250))
    switch (url.pathname) {
      case '/api/catalog':
        return ok({ categories, products: products.filter((p) => p.in_stock), banners: banners.filter((b) => b.active) })
      case '/api/settings':
        return ok({ payments })
      case '/api/admin/settings':
        payments[body.country] = body.payment
        return ok({ payment: body.payment })
      case '/api/me':
        return ok({ isAdmin: true })
      case '/api/orders':
      case '/api/admin/orders': {
        if (method === 'POST') {
          const items = (body.items as { id: number; qty: number }[]).map((i) => {
            const p = products.find((x) => x.id === i.id)!
            return { id: p.id, name_uz: p.name_uz, name_ru: p.name_ru, price: (body.country === 'kr' ? p.price_kr : p.price) ?? 0, qty: i.qty }
          })
          const order = {
            id: nextId++, tg_user_id: 1, tg_username: 'demo', customer_name: body.name, phone: body.phone,
            address: body.address, comment: body.comment, items, status: 'new', receipt_url: body.receipt ?? null, country: body.country, created_at: new Date().toISOString(),
            total: items.reduce((s, i) => s + i.price * i.qty, 0),
          }
          orders.unshift(order)
          return ok({ order })
        }
        if (method === 'PATCH') {
          const o = orders.find((x) => x.id === body.id)!
          o.status = body.status
          return ok({ order: o })
        }
        const st = url.searchParams.get('status')
        return ok({ orders: st ? orders.filter((o) => o.status === st) : orders })
      }
      case '/api/admin/products': {
        if (method === 'GET') return ok({ products })
        if (method === 'DELETE') {
          const i = products.findIndex((p) => p.id === Number(url.searchParams.get('id')))
          if (i >= 0) products.splice(i, 1)
          return ok({ ok: true })
        }
        const product = { ...body, id: body.id ?? Math.max(0, ...products.map((p) => p.id)) + 1 }
        const i = products.findIndex((p) => p.id === product.id)
        if (i >= 0) products[i] = product
        else products.unshift(product)
        return ok({ product })
      }
      case '/api/admin/categories': {
        if (method === 'DELETE') {
          const i = categories.findIndex((c) => c.id === Number(url.searchParams.get('id')))
          if (i >= 0) categories.splice(i, 1)
          return ok({ ok: true })
        }
        const category = { ...body, id: body.id ?? Math.max(0, ...categories.map((c) => c.id)) + 1 }
        const i = categories.findIndex((c) => c.id === category.id)
        if (i >= 0) categories[i] = category
        else categories.push(category)
        return ok({ category })
      }
      case '/api/admin/banners': {
        if (method === 'GET') return ok({ banners })
        if (method === 'DELETE') {
          const i = banners.findIndex((b) => b.id === Number(url.searchParams.get('id')))
          if (i >= 0) banners.splice(i, 1)
          return ok({ ok: true })
        }
        const banner = { ...body, id: body.id ?? Math.max(0, ...banners.map((b) => Number(b.id))) + 1 }
        const i = banners.findIndex((b) => b.id === banner.id)
        if (i >= 0) banners[i] = banner
        else banners.push(banner)
        return ok({ banner })
      }
      case '/api/admin/upload':
        return ok({ url: body.data })
    }
    return new Response('{"error":"not_found"}', { status: 404 })
  }
}

export {}
