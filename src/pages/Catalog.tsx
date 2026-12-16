import { useMemo, useState } from 'react'
import { Empty, ErrorBox, Loader, QtyControl, Thumb } from '../components.tsx'
import { IconSearch } from '../icons.tsx'
import { formatPrice, pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'

export default function Catalog() {
  const { t, lang, categories, products, catalogState, reloadCatalog } = useStore()
  const { push } = useNav()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<number | null>(null)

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

  return (
    <div className="page">
      <div className="search">
        <IconSearch />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.search} />
      </div>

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
        <Empty title={t.emptyShop} />
      ) : list.length === 0 ? (
        <Empty title={t.nothingFound} />
      ) : (
        <div className="grid">
          {list.map((p) => (
            <div key={p.id} className="product-card" onClick={() => push({ name: 'product', id: p.id })}>
              <Thumb src={p.image_url} alt={pick(p, 'name', lang)} />
              <div className="product-info">
                <div className="product-name">{pick(p, 'name', lang)}</div>
                <div className="product-bottom">
                  <span className="price">{formatPrice(p.price, lang)}</span>
                  <QtyControl id={p.id} compact />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
