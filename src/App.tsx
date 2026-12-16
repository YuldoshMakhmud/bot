import { useEffect, useMemo, useState } from 'react'
import { IconBack, IconCart, IconSettings, IconShop, IconUser } from './icons.tsx'
import { NavCtx, type Nav, type Screen, type Tab } from './nav.ts'
import Admin from './pages/Admin.tsx'
import Cart from './pages/Cart.tsx'
import Catalog from './pages/Catalog.tsx'
import Checkout from './pages/Checkout.tsx'
import ProductForm from './pages/ProductForm.tsx'
import ProductPage from './pages/ProductPage.tsx'
import Profile from './pages/Profile.tsx'
import { StoreProvider, useStore } from './store.tsx'
import { haptic, insideTelegram, tg } from './telegram.ts'

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}

function Shell() {
  const { t, cartCount, isAdmin } = useStore()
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
    ...(isAdmin ? [{ id: 'admin' as Tab, label: t.admin, icon: <IconSettings /> }] : []),
  ]

  return (
    <NavCtx.Provider value={nav}>
      {screen && !insideTelegram && (
        <button className="web-back" onClick={nav.pop}><IconBack /></button>
      )}
      <main className={screen ? 'with-sticky' : 'with-tabs'}>
        {screen?.name === 'product' && <ProductPage id={screen.id} />}
        {screen?.name === 'checkout' && <Checkout />}
        {screen?.name === 'productForm' && <ProductForm product={screen.product} onSaved={screen.onSaved} />}
        {!screen && tab === 'shop' && <Catalog />}
        {!screen && tab === 'cart' && <Cart />}
        {!screen && tab === 'profile' && <Profile />}
        {!screen && tab === 'admin' && <Admin />}
      </main>
      {!screen && (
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
