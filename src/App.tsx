import { useEffect, useMemo, useState } from 'react'
import { IconBack, IconCart, IconShop, IconUser } from './icons.tsx'
import { NavCtx, type Nav, type Screen, type Tab } from './nav.ts'
import Admin from './pages/Admin.tsx'
import Cart from './pages/Cart.tsx'
import Catalog from './pages/Catalog.tsx'
import Checkout from './pages/Checkout.tsx'
import ProductForm from './pages/ProductForm.tsx'
import ProductPage from './pages/ProductPage.tsx'
import Profile from './pages/Profile.tsx'
import { isIlgak } from './api.ts'
import { StoreProvider, useStore } from './store.tsx'
import { haptic, tg } from './telegram.ts'

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}

// Admin panel alohida manzilda: /admin (demo'da #admin)
const adminPage = location.pathname.startsWith('/admin') || isIlgak || location.hash === '#admin'

function Shell() {
  const { t, cartCount } = useStore()
  const [tab, setTabState] = useState<Tab>('shop')
  const [stack, setStack] = useState<Screen[]>([])

  const nav = useMemo<Nav>(() => ({
    tab,
    setTab: (next) => {
      haptic('light')
      setStack([])
      setTabState(next)
      window.scrollTo(0, 0)
    },
    push: (s) => {
      setStack((st) => [...st, s])
      window.scrollTo(0, 0)
    },
    pop: () => setStack((st) => st.slice(0, -1)),
  }), [tab])

  // Telegram'ning "Orqaga" tugmasi
  useEffect(() => {
    const back = tg?.BackButton
    if (!back) return
    if (stack.length) back.show()
    else back.hide()
    back.onClick(nav.pop)
    return () => back.offClick(nav.pop)
  }, [stack.length, nav])

  const screen = stack[stack.length - 1]
  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'shop', label: t.shop, icon: <IconShop /> },
    { id: 'cart', label: t.cart, icon: <IconCart />, badge: cartCount },
    { id: 'profile', label: t.profile, icon: <IconUser /> },
  ]

  return (
    <NavCtx.Provider value={nav}>
      {screen && !tg?.BackButton && (
        <button className="web-back" onClick={nav.pop}><IconBack /></button>
      )}
      <main className={screen ? 'with-sticky' : adminPage ? '' : 'with-tabs'}>
        {screen?.name === 'product' && <ProductPage id={screen.id} />}
        {screen?.name === 'checkout' && <Checkout />}
        {screen?.name === 'productForm' && <ProductForm product={screen.product} onSaved={screen.onSaved} />}
        {!screen && (adminPage ? <Admin /> : (
          <>
            {tab === 'shop' && <Catalog />}
            {tab === 'cart' && <Cart />}
            {tab === 'profile' && <Profile />}
          </>
        ))}
      </main>
      {!screen && !adminPage && (
        <nav className="tabbar">
          {tabs.map((x) => (
            <button key={x.id} className={tab === x.id ? 'active' : ''} onClick={() => nav.setTab(x.id)}>
              <span className="tab-icon">{x.icon}{!!x.badge && <span className="tab-badge">{x.badge}</span>}</span>
              <span>{x.label}</span>
            </button>
          ))}
        </nav>
      )}
    </NavCtx.Provider>
  )
}
