import { IconImage } from './icons.tsx'
import { FLAGS } from './i18n.ts'
import { useStore } from './store.tsx'
import type { Country } from './types.ts'
import { haptic } from './telegram.ts'

export function Thumb({ src, alt }: { src: string | null; alt: string }) {
  return src ? (
    <img className="thumb" src={src} alt={alt} loading="lazy" />
  ) : (
    <div className="thumb thumb-empty"><IconImage /></div>
  )
}

export function QtyControl({ id, compact }: { id: number; compact?: boolean }) {
  const { cart, setQty, t } = useStore()
  const qty = cart[id] ?? 0
  if (!qty) {
    return (
      <button
        className={compact ? 'add-btn' : 'btn'}
        aria-label={t.addToCart}
        onClick={(e) => {
          e.stopPropagation()
          haptic('light')
          setQty(id, 1)
        }}
      >
        {compact ? '+' : t.addToCart}
      </button>
    )
  }
  return (
    <div className={compact ? 'qty qty-sm' : 'qty'} onClick={(e) => e.stopPropagation()}>
      <button onClick={() => { haptic('light'); setQty(id, qty - 1) }} aria-label="-">−</button>
      <span>{qty}</span>
      <button onClick={() => { haptic('light'); setQty(id, qty + 1) }} aria-label="+">+</button>
    </div>
  )
}

export function Loader() {
  const { t } = useStore()
  return <div className="center muted"><div className="spinner" />{t.loading}</div>
}

export function ErrorBox({ onRetry }: { onRetry: () => void }) {
  const { t } = useStore()
  return (
    <div className="center">
      <p className="muted">{t.error}</p>
      <button className="btn btn-ghost" onClick={onRetry}>{t.retry}</button>
    </div>
  )
}

export function Empty({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="center empty">
      <h3>{title}</h3>
      {hint && <p className="muted">{hint}</p>}
      {action}
    </div>
  )
}

export function StatusBadge({ status }: { status: keyof ReturnType<typeof useStore>['t']['statuses'] }) {
  const { t } = useStore()
  return <span className={`badge badge-${status}`}>{t.statuses[status]}</span>
}

/** Tepadagi davlat tanlash: O'zbekiston / Koreya */
export function CountrySwitch() {
  const { country, setCountry, t } = useStore()
  const items: [Country, string][] = [['uz', t.countryUz], ['kr', t.countryKr]]
  return (
    <div className="country-switch" role="tablist">
      {items.map(([c, label]) => (
        <button key={c} role="tab" aria-selected={country === c} className={country === c ? 'active' : ''}
          onClick={() => { haptic('light'); setCountry(c) }}>
          <span className="flag">{FLAGS[c]}</span> {label}
        </button>
      ))}
    </div>
  )
}
