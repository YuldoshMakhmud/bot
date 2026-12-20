import { useMemo, useRef, useState } from 'react'
import { Empty, ErrorBox, Loader, QtyControl, Thumb } from '../components.tsx'
import { IconSearch } from '../icons.tsx'
import { pick } from '../i18n.ts'
import { BannerCarousel, CountrySwitch } from '../components.tsx'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { getUser } from '../telegram.ts'

function greeting(t: ReturnType<typeof useStore>['t']) {
  const h = new Date().getHours()
  return h < 12 ? t.morning : h < 18 ? t.day : t.evening
}

export default function Catalog() {
  const { t, lang, categories, banners, available: products, catalogState, reloadCatalog, priceOf, money } = useStore()
  const { push, setTab } = useNav()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<number | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const user = getUser()

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter(
      (p) =>
        (cat === null || p.category_id === cat) &&
        (!q || [p.name_uz, p.name_ru, p.description_uz, p.description_ru].some((s) => s.toLowerCase().includes(q))),
    )
  }, [products, query, cat])

  if (catalogState === 'loading') return <Loader />
  if (catalogState === 'error') return <ErrorBox onRetry={reloadCatalog} />

  const usedCats = categories.filter((c) => products.some((p) => p.category_id === c.id))
  const showTop = !query && cat === null
  // Admin banner qo'shmagan bo'lsa, eng yangi mahsulot banner bo'ladi
  const featured = showTop && !banners.length ? products.find((p) => p.image_url) : undefined
  const name = user?.first_name ?? t.guest

  return (
    <div className="page">
      <header className="greet">
        <div>
          <div className="greet-hi">{t.hi}, {name}</div>
          <div className="greet-title">{greeting(t)}</div>
        </div>
        <button className="greet-avatar" onClick={() => setTab('profile')}>
          {user?.photo_url ? <img src={user.photo_url} alt="" /> : name.charAt(0)}
        </button>
      </header>

      <CountrySwitch />

      <div className="search-row">
        <div className="search">
          <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} />
        </div>
        <button className="search-btn" onClick={() => searchRef.current?.focus()} aria-label={t.search}>
          <IconSearch />
        </button>
      </div>

      {showTop && banners.length > 0 && <BannerCarousel onOpenCategory={(id) => setCat(id)} />}

      {featured && (
        <div className="banner" onClick={() => push({ name: 'product', id: featured.id })}>
          <div className="banner-text">
            <span className="banner-tag">{t.newArrival}</span>
            <div className="banner-name">{pick(featured, 'name', lang)}</div>
            <div className="banner-price">{money(priceOf(featured)!)}</div>
            <span className="banner-btn">{t.view} →</span>
          </div>
          <img src={featured.image_url!} alt="" />
        </div>
      )}

      {usedCats.length > 0 && (
        <div className="chips">
          <button className={cat === null ? 'chip active' : 'chip'} onClick={() => setCat(null)}>{t.all}</button>
          {usedCats.map((c) => (
            <button key={c.id} className={cat === c.id ? 'chip active' : 'chip'} onClick={() => setCat(c.id)}>
              {pick(c, 'name', lang)}
            </button>
          ))}
        </div>
      )}

      {products.length === 0 ? (
        <Empty title={t.emptyCountry} />
      ) : list.length === 0 ? (
        <Empty title={t.nothingFound} />
      ) : (
        <div className="grid">
          {list.map((p) => (
            <div key={p.id} className="product-card" onClick={() => push({ name: 'product', id: p.id })}>
              <div className="product-img">
                <Thumb src={p.image_url} alt={pick(p, 'name', lang)} />
                <div className="product-add"><QtyControl id={p.id} compact /></div>
              </div>
              <div className="product-name">{pick(p, 'name', lang)}</div>
              <div className="price">{money(priceOf(p)!)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
