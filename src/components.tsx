import { useEffect, useRef, useState } from 'react'
import { IconImage } from './icons.tsx'
import { FLAGS, pick } from './i18n.ts'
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

/** Bosh sahifadagi aylanib turadigan bannerlar (4 soniyada bir almashadi, barmoq bilan suriladi). */
export function BannerCarousel({ onOpenCategory }: { onOpenCategory: (id: number) => void }) {
  const { banners, lang } = useStore()
  const ref = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const paused = useRef(false)

  // Hozir qaysi slayd ko'rinayotganini kuzatish
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth))
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // Avtomatik aylanish
  useEffect(() => {
    if (banners.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      const el = ref.current
      if (!el || paused.current) return
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % banners.length
      el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    }, 4000)
    return () => clearInterval(id)
  }, [banners.length])

  const go = (i: number) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: 'smooth' })

  return (
    <div className="carousel">
      <div
        className="carousel-track"
        ref={ref}
        onPointerDown={() => (paused.current = true)}
        onPointerUp={() => setTimeout(() => (paused.current = false), 3000)}
      >
        {banners.map((b) => {
          const title = pick(b, 'title', lang)
          return (
            <div
              key={b.id}
              className={b.category_id ? 'slide clickable' : 'slide'}
              onClick={() => { if (b.category_id) { haptic('light'); onOpenCategory(b.category_id) } }}
            >
              <img src={b.image_url} alt={title} draggable={false} />
              {title && <div className="slide-title">{title}</div>}
            </div>
          )
        })}
      </div>
      {banners.length > 1 && (
        <div className="dots">
          {banners.map((b, i) => (
            <button key={b.id} className={i === index ? 'active' : ''} onClick={() => go(i)} aria-label={String(i + 1)} />
          ))}
        </div>
      )}
    </div>
  )
}
