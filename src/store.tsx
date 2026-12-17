import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api.ts'
import { dicts, initialLang, type Lang } from './i18n.ts'
import { insideTelegram } from './telegram.ts'
import type { Category, Product } from './types.ts'

type Cart = Record<number, number> // productId -> soni

type Store = {
  lang: Lang
  setLang: (l: Lang) => void
  t: (typeof dicts)['uz']
  categories: Category[]
  products: Product[]
  catalogState: 'loading' | 'ready' | 'error'
  reloadCatalog: () => void
  cart: Cart
  setQty: (id: number, qty: number) => void
  clearCart: () => void
  cartCount: number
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
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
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
    // Savatda faqat hozir katalogda bor mahsulotlar hisoblanadi.
    const known = new Set(products.map((p) => p.id))
    const cartCount = Object.entries(cart)
      .filter(([id]) => catalogState !== 'ready' || known.has(Number(id)))
      .reduce((s, [, q]) => s + q, 0)
    return {
      lang,
      setLang: (l) => {
        localStorage.setItem('lang', l)
        setLangState(l)
      },
      t: dicts[lang],
      categories,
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
  }, [lang, categories, products, catalogState, reloadCatalog, cart, isAdmin])

  return (
    <Ctx.Provider value={value}>
      {children}
      {toastText && <div className="toast">{toastText}</div>}
    </Ctx.Provider>
  )
}
