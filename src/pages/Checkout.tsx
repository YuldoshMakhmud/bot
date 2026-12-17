import { useState } from 'react'
import { api } from '../api.ts'
import { Empty } from '../components.tsx'
import { IconCheck } from '../icons.tsx'
import { formatPrice, pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { getUser, insideTelegram, notify } from '../telegram.ts'

export default function Checkout() {
  const { cart, products, lang, t, clearCart, toast } = useStore()
  const { setTab } = useNav()
  const user = getUser()
  const saved = JSON.parse(localStorage.getItem('contact') ?? '{}') as Record<string, string>
  const [name, setName] = useState(saved.name ?? [user?.first_name, user?.last_name].filter(Boolean).join(' '))
  const [phone, setPhone] = useState(saved.phone ?? '+998 ')
  const [address, setAddress] = useState(saved.address ?? '')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [doneId, setDoneId] = useState<number | null>(null)

  const lines = products.filter((p) => cart[p.id]).map((p) => ({ p, qty: cart[p.id] }))
  const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0)

  if (doneId) {
    return (
      <Empty
        title={`${t.orderDone} #${doneId}`}
        hint={t.orderDoneHint}
        action={
          <>
            <div className="success-icon"><IconCheck /></div>
            <button className="btn btn-auto" onClick={() => setTab('profile')}>{t.myOrders}</button>
          </>
        }
      />
    )
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!insideTelegram) return toast(t.openInTelegram)
    if (!name.trim() || phone.replace(/\D/g, '').length < 9 || !address.trim()) return toast(t.fillAll)
    setBusy(true)
    try {
      localStorage.setItem('contact', JSON.stringify({ name, phone, address }))
      const { order } = await api.createOrder({
        items: lines.map((l) => ({ id: l.p.id, qty: l.qty })),
        name, phone, address, comment,
      })
      clearCart()
      notify('success')
      setDoneId(order.id)
    } catch {
      notify('error')
      toast(t.error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="page" onSubmit={submit}>
      <h2 className="section-title">{t.checkout}</h2>
      <div className="card form">
        <label>{t.yourName}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label>{t.phone}<input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" /></label>
        <label>{t.address}<textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} /></label>
        <label>{t.comment}<textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} /></label>
      </div>
      <div className="card list">
        {lines.map(({ p, qty }) => (
          <div key={p.id} className="summary-row">
            <span>{pick(p, 'name', lang)} × {qty}</span>
            <span>{formatPrice(p.price * qty, lang)}</span>
          </div>
        ))}
      </div>
      <div className="sticky-bottom">
        <div className="total-row"><span>{t.total}</span><b>{formatPrice(total, lang)}</b></div>
        <button className="btn" disabled={busy || !lines.length}>{busy ? t.sending : t.confirmOrder}</button>
      </div>
    </form>
  )
}
