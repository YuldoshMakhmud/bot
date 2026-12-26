import { Empty, PriceTag, ProductBadges, QtyControl, Thumb } from '../components.tsx'
import { pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { haptic } from '../telegram.ts'

export default function ProductPage({ id }: { id: number }) {
  const { available: products, lang, t, categories, cart, setQty, priceOf, oldPriceOf, money } = useStore()
  const { push } = useNav()
  const p = products.find((x) => x.id === id)
  if (!p) return <Empty title={t.nothingFound} />
  const cat = categories.find((c) => c.id === p.category_id)
  const desc = pick(p, 'description', lang)

  function buyNow() {
    haptic('medium')
    if (!cart[p!.id]) setQty(p!.id, 1)
    push({ name: 'checkout' })
  }

  return (
    <div className="page product-page">
      <div className="hero-img"><Thumb src={p.image_url} alt={pick(p, 'name', lang)} /><ProductBadges p={p} /></div>
      <div className="product-head">
        <div>
          {cat && <div className="muted small">{pick(cat, 'name', lang)}</div>}
          <h1 className="title">{pick(p, 'name', lang)}</h1>
        </div>
        <div className="price-col">
          <PriceTag p={p} accent />
          {oldPriceOf(p) && <div className="save-note">{t.youSave}: {money(oldPriceOf(p)! - priceOf(p)!)}</div>}
        </div>
      </div>
      {desc && (
        <div>
          <h3 className="sub-title">{t.details}</h3>
          <p className="desc">{desc}</p>
        </div>
      )}
      <div className="sticky-bottom buy-bar">
        <div className="buy-qty"><QtyControl id={p.id} /></div>
        <button className="btn" onClick={buyNow}>{t.buyNow}</button>
      </div>
    </div>
  )
}
