import { useMemo, useRef, useState } from 'react'
import { Empty, ErrorBox, Loader, ProductCard, discountPercent } from '../components.tsx'
import { IconSearch } from '../icons.tsx'
import { pick } from '../i18n.ts'
import { BannerCarousel, CountrySwitch } from '../components.tsx'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { getUser } from '../telegram.ts'
import type { Product } from '../types.ts'

type Tag = 'top' | 'new' | 'sale'
type Sort = 'default' | 'cheap' | 'expensive' | 'discount'

function greeting(t: ReturnType<typeof useStore>['t']) {
  const h = new Date().getHours()
  return h < 12 ? t.morning : h < 18 ? t.day : t.evening
}

export default function Catalog() {
  const { t, lang, categories, banners, available: products, catalogState, reloadCatalog, priceOf, oldPriceOf, money } = useStore()
  const { push, setTab } = useNav()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<number | null>(null)
  const [tag, setTag] = useState<Tag | null>(null)
  const [sort, setSort] = useState<Sort>('default')
  const searchRef = useRef<HTMLInputElement>(null)
  const user = getUser()

  const off = (p: Product) => discountPercent(priceOf(p), oldPriceOf(p))
  const hasTag = (p: Product, g: Tag) => (g === 'top' ? !!p.is_top : g === 'new' ? !!p.is_new : off(p) > 0)

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const found = products.filter(
      (p) =>
        (cat === null || p.category_id === cat) &&
        (tag === null || hasTag(p, tag)) &&
        (!q || [p.name_uz, p.name_ru, p.description_uz, p.description_ru].some((s) => s.toLowerCase().includes(q))),
    )
    const by = { cheap: (a: Product, b: Product) => priceOf(a)! - priceOf(b)!, expensive: (a: Product, b: Product) => priceOf(b)! - priceOf(a)!, discount: (a: Product, b: Product) => off(b) - off(a) }
    return sort === 'default' ? found : [...found].sort(by[sort])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, query, cat, tag, sort, priceOf, oldPriceOf])

  if (catalogState === 'loading') return <Loader />
  if (catalogState === 'error') return <ErrorBox onRetry={reloadCatalog} />

  const usedCats = categories.filter((c) => products.some((p) => p.category_id === c.id))
  const showTop = !query && cat === null && tag === null
  const tags: Tag[] = ['top', 'new', 'sale']
  const tagLabel = { top: `🔥 ${t.tagTop}`, new: `🆕 ${t.tagNew}`, sale: `🏷 ${t.tagSale}` }
  const secTitle = { top: t.secTop, new: t.secNew, sale: t.secSale }
  const sections = showTop ? tags.map((g) => ({ g, items: products.filter((p) => hasTag(p, g)) })).filter((x) => x.items.length) : []
  const usedTags = tags.filter((g) => products.some((p) => hasTag(p, g)))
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

      {sections.map(({ g, items }) => (
        <section key={g} className="shelf">
          <div className="shelf-head">
            <h3 className="sub-title">{secTitle[g]}</h3>
            <button className="link-btn" onClick={() => setTag(g)}>{t.seeAll} →</button>
          </div>
          <div className="shelf-row">
            {items.slice(0, 10).map((p) => <ProductCard key={p.id} p={p} small />)}
          </div>
        </section>
      ))}

      {(usedCats.length > 0 || usedTags.length > 0) && (
        <div className="chips">
          <button className={cat === null && tag === null ? 'chip active' : 'chip'} onClick={() => { setCat(null); setTag(null) }}>{t.all}</button>
          {usedTags.map((g) => (
            <button key={g} className={tag === g ? 'chip active' : 'chip'} onClick={() => setTag(tag === g ? null : g)}>{tagLabel[g]}</button>
          ))}
          {usedCats.map((c) => (
            <button key={c.id} className={cat === c.id ? 'chip active' : 'chip'} onClick={() => setCat(c.id)}>
              {pick(c, 'name', lang)}
            </button>
          ))}
        </div>
      )}

      {products.length > 0 && (
        <div className="sort-row">
          <span className="muted small">{list.length} {t.countUnit}</span>
          <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="default">{t.sortDefault}</option>
            <option value="cheap">{t.sortCheap}</option>
            <option value="expensive">{t.sortExpensive}</option>
            <option value="discount">{t.sortDiscount}</option>
          </select>
        </div>
      )}

      {products.length === 0 ? (
        <Empty title={t.emptyCountry} />
      ) : list.length === 0 ? (
        <Empty title={t.nothingFound} />
      ) : (
        <div className="grid">
          {list.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </div>
  )
}
