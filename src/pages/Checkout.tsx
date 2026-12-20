import { useEffect, useState } from 'react'
import { api, resizeImage } from '../api.ts'
import { Empty, Loader } from '../components.tsx'
import { IconCheck, IconCopy, IconImage } from '../icons.tsx'
import { FLAGS, pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { getUser, haptic, insideTelegram, notify } from '../telegram.ts'
import type { Country, PaymentSettings } from '../types.ts'

function readContact(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem('contact') ?? '{}')
  } catch {
    return {}
  }
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Eski WebView'lar uchun
    const el = document.createElement('textarea')
    el.value = text
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    el.remove()
    return ok
  }
}

/** Karta raqamini 4 tadan guruhlab ko'rsatadi. */
function formatCard(n: string) {
  const d = n.replace(/\D/g, '')
  // 16 xonali karta: 4 tadan guruh; boshqa (masalan Koreya hisob raqami) o'zgarishsiz
  return d.length === 16 && d === n.replace(/\s/g, '') ? d.replace(/(.{4})(?=.)/g, '$1 ') : n
}

export default function Checkout() {
  const { cart, available: products, lang, t, clearCart, toast, country, priceOf, money } = useStore()
  const { setTab } = useNav()
  const user = getUser()
  const saved = readContact()
  const [name, setName] = useState(saved.name ?? [user?.first_name, user?.last_name].filter(Boolean).join(' '))
  const [phone, setPhone] = useState(saved.phone ?? (country === 'kr' ? '+82 ' : '+998 '))
  const [address, setAddress] = useState(saved.address ?? '')
  const [comment, setComment] = useState('')
  const [payments, setPayments] = useState<Record<Country, PaymentSettings> | null>(null)
  const payment = payments?.[country] ?? null
  const [receipt, setReceipt] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [doneId, setDoneId] = useState<number | null>(null)

  useEffect(() => {
    api.settings()
      .then((d) => setPayments(d.payments))
      .catch(() => {
        const empty = { card_number: '', card_type: '', card_holder: '' }
        setPayments({ uz: empty, kr: empty })
      })
  }, [])

  const lines = products.filter((p) => cart[p.id]).map((p) => ({ p, qty: cart[p.id] }))
  const total = lines.reduce((s, l) => s + priceOf(l.p)! * l.qty, 0)
  const needReceipt = Boolean(payment?.card_number)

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

  async function pickReceipt(file?: File) {
    if (!file) return
    try {
      setReceipt(await resizeImage(file, 1280))
      haptic('light')
    } catch {
      toast(t.error)
    }
  }

  async function copyCard() {
    if (!payment) return
    if (await copyText(payment.card_number.replace(/\D/g, ''))) {
      haptic('light')
      toast(t.copied)
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!insideTelegram) return toast(t.openInTelegram)
    if (!name.trim() || phone.replace(/\D/g, '').length < 9 || !address.trim()) return toast(t.fillAll)
    if (needReceipt && !receipt) {
      notify('warning')
      return toast(t.receiptRequired)
    }
    setBusy(true)
    try {
      localStorage.setItem('contact', JSON.stringify({ name, phone, address }))
      const { order } = await api.createOrder({
        items: lines.map((l) => ({ id: l.p.id, qty: l.qty })),
        name, phone, address, comment,
        receipt: receipt ?? undefined,
        country,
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

      <div className="card list">
        {lines.map(({ p, qty }) => (
          <div key={p.id} className="summary-row">
            <span>{pick(p, 'name', lang)} × {qty}</span>
            <span>{money(priceOf(p)! * qty)}</span>
          </div>
        ))}
      </div>

      <h3 className="sub-title">{t.delivery}</h3>
      <div className="card form">
        <label>{t.yourName}<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label>{t.phone}<input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" /></label>
        <label>{t.address}<textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={2} /></label>
        <label>{t.comment}<textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} /></label>
      </div>

      {!payment ? <Loader /> : needReceipt && (
        <>
          <h3 className="sub-title">{t.payment}</h3>
          <div className="pay-card">
            <div className="pay-top">
              <span>{FLAGS[country]} {country === 'kr' ? t.payToAccount : t.payToCard}</span>
              {payment.card_type && <span className="pay-type">{payment.card_type}</span>}
            </div>
            <div className="pay-number">{formatCard(payment.card_number)}</div>
            <div className="pay-bottom">
              <span>{payment.card_holder}</span>
              <button type="button" className="pay-copy" onClick={copyCard}><IconCopy /> {t.copy}</button>
            </div>
          </div>
          <p className="muted small">{t.payNote}</p>

          <label className={receipt ? 'receipt receipt-done' : 'receipt'}>
            {receipt ? <img src={receipt} alt={t.receipt} /> : <span className="receipt-icon"><IconImage /></span>}
            <span className="receipt-text">
              <b>{t.receipt}</b>
              <span className="muted small">{receipt ? t.changeReceipt : t.uploadReceipt}</span>
            </span>
            {receipt && <span className="receipt-ok"><IconCheck /></span>}
            <input type="file" accept="image/*" hidden onChange={(e) => pickReceipt(e.target.files?.[0])} />
          </label>
        </>
      )}

      <div className="sticky-bottom">
        <div className="total-row"><span>{t.total}</span><b>{money(total)}</b></div>
        <button className="btn" disabled={busy || !lines.length || !payment}>{busy ? t.sending : t.confirmOrder}</button>
      </div>
    </form>
  )
}
