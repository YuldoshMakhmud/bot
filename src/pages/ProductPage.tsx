import { Empty, QtyControl, Thumb } from '../components.tsx'
import { formatPrice, pick } from '../i18n.ts'
import { useStore } from '../store.tsx'

export default function ProductPage({ id }: { id: number }) {
  const { products, lang, t, categories } = useStore()
  const p = products.find((x) => x.id === id)
  if (!p) return <Empty title={t.nothingFound} />
  const cat = categories.find((c) => c.id === p.category_id)
  const desc = pick(p, 'description', lang)

  return (
    <div className="page product-page">
      <div className="hero-img"><Thumb src={p.image_url} alt={pick(p, 'name', lang)} /></div>
      <div className="card">
        {cat && <div className="muted small">{pick(cat, 'name', lang)}</div>}
        <h1 className="title">{pick(p, 'name', lang)}</h1>
        <div className="price big">{formatPrice(p.price, lang)}</div>
        {desc && <p className="desc">{desc}</p>}
      </div>
      <div className="sticky-bottom"><QtyControl id={p.id} /></div>
    </div>
  )
}
