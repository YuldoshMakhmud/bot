import { Empty, QtyControl, Thumb } from '../components.tsx'
import { IconTrash } from '../icons.tsx'
import { formatPrice, pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'

export default function Cart() {
  const { cart, products, lang, t, setQty } = useStore()
  const { push, setTab } = useNav()
  const lines = products.filter((p) => cart[p.id]).map((p) => ({ p, qty: cart[p.id] }))
  const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0)

  if (!lines.length) {
    return (
      <Empty
        title={t.emptyCart}
        hint={t.emptyCartHint}
        action={<button className="btn btn-auto" onClick={() => setTab('shop')}>{t.goShopping}</button>}
      />
    )
  }

  return (
    <div className="page">
      <h2 className="section-title">{t.cart}</h2>
      <div className="card list">
        {lines.map(({ p, qty }) => (
          <div key={p.id} className="cart-row">
            <div className="cart-thumb" onClick={() => push({ name: 'product', id: p.id })}>
              <Thumb src={p.image_url} alt="" />
            </div>
            <div className="cart-info">
              <div className="product-name">{pick(p, 'name', lang)}</div>
              <div className="price">{formatPrice(p.price * qty, lang)}</div>
              <div className="cart-actions">
                <QtyControl id={p.id} compact />
                <button className="icon-btn" onClick={() => setQty(p.id, 0)} aria-label={t.delete}><IconTrash /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="sticky-bottom">
        <div className="total-row"><span>{t.total}</span><b>{formatPrice(total, lang)}</b></div>
        <button className="btn" onClick={() => push({ name: 'checkout' })}>{t.checkout}</button>
      </div>
    </div>
  )
}
