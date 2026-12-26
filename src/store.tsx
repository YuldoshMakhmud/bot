import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api.ts'
import { dicts, formatPrice, initialLang, type Lang } from './i18n.ts'
import { getUser, insideTelegram } from './telegram.ts'
import type { Banner, Category, Country, Product } from './types.ts'

type Cart = Record<number, number> // productId -> soni

type Store = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (typeof dicts)['uz']
  categories: Category[]
  /** Tanlangan davlatdagi faol bannerlar */
  banners: Banner[]
  products: Product[]
  catalogState: 'loading' | 'ready' | 'error'
  reloadCatalog: () => void
  cart: Cart
  setQty: (id: number, qty: number) => void
  clearCart: () => void
  cartCount: number
  country: Country
  setCountry: (c: Country) => void
  /** Mahsulotning tanlangan davlatdagi narxi (null = sotilmaydi) */
  priceOf: (p: Product) => number | null
  /** Chegirma bo'lsa eski narx, aks holda null */
  oldPriceOf: (p: Product) => number | null
  /** Narxni tanlangan davlat valyutasida yozadi */
  money: (n: number) => string
  /** Tanlangan davlatda sotiladigan mahsulotlar */
  available: Product[]
  isAdmin: boolean | null // null = hali tekshirilmoqda
  toast: (text: string) => void
}

const Ctx = createContext<Store | null>(null)

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const [country, setCountryState] = useState<Country>(() => {
    try {
      const c = localStorage.getItem('country')
      if (c === 'uz' || c === 'kr') return c
    } catch { /* */ }
    return getUser()?.language_code === 'ko' ? 'kr' : 'uz'
  })
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [allBanners, setBanners] = useState<Banner[]>([])
  const [catalogState, setCatalogState] = useState<Store['catalogState']>('loading')
  const [cart, setCart] = useState<Cart>(() => {
    try {
      return JSON.parse(localStorage.getItem('cart') ?? '{}') as Cart
    } catch {
      return {}
    }
  })
  const [isAdmin, setIsAdmin] = useState<boolean | null>(insideTelegram ? null : false)
  const [toastText, setToastText] = useState<string | null>(null)

  const reloadCatalog = useCallback(() => {
    setCatalogState('loading')
    api.catalog()
      .then((d) => {
        setCategories(d.categories)
        setProducts(d.products)
        setBanners(d.banners ?? [])
        setCatalogState('ready')
      })
      .catch(() => setCatalogState('error'))
  }, [])

  useEffect(reloadCatalog, [reloadCatalog])

  useEffect(() => {
    if (insideTelegram) api.me().then((d) => setIsAdmin(d.isAdmin)).catch(() => setIsAdmin(false))
  }, [])

  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart])

  useEffect(() => {
    if (!toastText) return
    const id = setTimeout(() => setToastText(null), 2200)
    return () => clearTimeout(id)
  }, [toastText])

  const value = useMemo<Store>(() => {
    const priceOf = (p: Product) => (country === 'kr' ? p.price_kr : p.price)
    const oldPriceOf = (p: Product) => {
      const now = priceOf(p)
      const old = (country === 'kr' ? p.old_price_kr : p.old_price) ?? null
      return now !== null && old !== null && old > now ? old : null
    }
    const available = products.filter((p) => priceOf(p) !== null)
    // Savatda faqat tanlangan davlatda sotiladigan mahsulotlar hisoblanadi.
    const known = new Set(available.map((p) => p.id))
    const cartCount = Object.entries(cart)
      .filter(([id]) => catalogState !== 'ready' || known.has(Number(id)))
      .reduce((s, [, q]) => s + q, 0)
    return {
      country,
      setCountry: (c) => {
        try { localStorage.setItem('country', c) } catch { /* */ }
        setCountryState(c)
      },
      priceOf,
      oldPriceOf,
      money: (n) => formatPrice(n, lang, country),
      available,
      lang,
      setLang: (l) => {
        localStorage.setItem('lang', l)
        setLangState(l)
      },
      t: dicts[lang],
      categories,
      banners: allBanners.filter((b) => !b.country || b.country === country),
      products,
      catalogState,
      reloadCatalog,
      cart,
      setQty: (id, qty) =>
        setCart((c) => {
          const next = { ...c }
          if (qty <= 0) delete next[id]
          else next[id] = Math.min(qty, 99)
          return next
        }),
      clearCart: () => setCart({}),
      cartCount,
      isAdmin,
      toast: setToastText,
    }
  }, [country, lang, categories, allBanners, products, catalogState, reloadCatalog, cart, isAdmin])

  return (
    <Ctx.Provider value={value}>
      {children}
      {toastText && <div className="toast">{toastText}</div>}
    </Ctx.Provider>
  )
}
