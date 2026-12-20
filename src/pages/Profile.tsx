import { useEffect, useState } from 'react'
import { api } from '../api.ts'
import { Empty, ErrorBox, Loader, StatusBadge } from '../components.tsx'
import { FLAGS, formatPrice, pick, type Lang } from '../i18n.ts'
import { useStore } from '../store.tsx'
import { getUser, insideTelegram } from '../telegram.ts'
import type { Order } from '../types.ts'

export default function Profile() {
  const { t, lang, setLang } = useStore()
  const user = getUser()
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = () => {
    setFailed(false)
    if (!insideTelegram) return setOrders([])
    api.myOrders().then((d) => setOrders(d.orders)).catch(() => setFailed(true))
  }
  useEffect(load, [])

  const name = user ? [user.first_name, user.last_name].filter(Boolean).join(' ') : 'Mehmon'

  return (
    <div className="page">
      <div className="card profile-head">
        {user?.photo_url ? <img className="avatar" src={user.photo_url} alt="" /> : <div className="avatar">{name.charAt(0)}</div>}
        <div>
          <div className="product-name">{name}</div>
          {user?.username && <div className="muted small">@{user.username}</div>}
        </div>
      </div>

      <div className="card row-between">
        <span>{t.language}</span>
        <div className="segmented">
          {(['uz', 'ru'] as Lang[]).map((l) => (
            <button key={l} className={lang === l ? 'active' : ''} onClick={() => setLang(l)}>
              {l === 'uz' ? "O'zbekcha" : 'Русский'}
            </button>
          ))}
        </div>
      </div>

      <h2 className="section-title">{t.myOrders}</h2>
      {failed ? <ErrorBox onRetry={load} /> : !orders ? <Loader /> : orders.length === 0 ? (
        <Empty title={t.noOrders} hint={insideTelegram ? undefined : t.openInTelegram} />
      ) : (
        orders.map((o) => (
          <div key={o.id} className="card order">
            <div className="row-between">
              <b>{FLAGS[o.country ?? 'uz']} {t.order} #{o.id}</b>
              <StatusBadge status={o.status} />
            </div>
            <div className="muted small">{new Date(o.created_at).toLocaleString(lang === 'ru' ? 'ru-RU' : 'uz-UZ')}</div>
            <div className="order-items">
              {o.items.map((i) => <div key={i.id}>{pick(i, 'name', lang)} × {i.qty}</div>)}
            </div>
            <div className="row-between"><span>{t.total}</span><b>{formatPrice(o.total, lang, o.country)}</b></div>
          </div>
        ))
      )}
    </div>
  )
}
