import { useCallback, useEffect, useState } from 'react'
import { api, isIlgak, resizeImage } from '../api.ts'
import { Empty, ErrorBox, Loader, StatusBadge, Thumb } from '../components.tsx'
import { IconTrash } from '../icons.tsx'
import { FLAGS, formatPrice, pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { confirmAction, haptic } from '../telegram.ts'
import type { Banner, Category, Country, Order, OrderStatus, PaymentSettings, Product } from '../types.ts'

type Section = 'orders' | 'products' | 'categories' | 'banners' | 'payment'

export default function Admin() {
  const { t, isAdmin } = useStore()
  const [section, setSection] = useState<Section>('orders')
  if (isAdmin === null) return <Loader />
  if (!isAdmin) return <Empty title={t.notAdmin} hint={t.notAdminHint} />

  return (
    <div className="page">
      <h1 className="admin-title">{t.adminPanel}{isIlgak && ' · ILGAK/06'}</h1>
      <div className="segmented wide">
        {(['orders', 'products', 'categories', 'banners', 'payment'] as Section[]).map((s) => (
          <button key={s} className={section === s ? 'active' : ''} onClick={() => setSection(s)}>{t[s]}</button>
        ))}
      </div>
      {section === 'orders' && <OrdersAdmin />}
      {section === 'products' && <ProductsAdmin />}
      {section === 'categories' && <CategoriesAdmin />}
      {section === 'banners' && <BannersAdmin />}
      {section === 'payment' && <PaymentAdmin />}
    </div>
  )
}

const STATUSES: OrderStatus[] = ['new', 'confirmed', 'delivering', 'done', 'cancelled']

function OrdersAdmin() {
  const { t, lang, toast } = useStore()
  const [filter, setFilter] = useState<OrderStatus | undefined>('new')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    setOrders(null)
    api.admin.orders(filter).then((d) => setOrders(d.orders)).catch(() => setFailed(true))
  }, [filter])
  useEffect(load, [load])

  async function change(o: Order, status: OrderStatus) {
    haptic('medium')
    try {
      const { order } = await api.admin.setStatus(o.id, status)
      setOrders((list) => list?.map((x) => (x.id === order.id ? order : x)) ?? null)
      toast(t.saved)
    } catch {
      toast(t.error)
    }
  }

  return (
    <>
      <div className="chips">
        <button className={!filter ? 'chip active' : 'chip'} onClick={() => setFilter(undefined)}>{t.all}</button>
        {STATUSES.map((s) => (
          <button key={s} className={filter === s ? 'chip active' : 'chip'} onClick={() => setFilter(s)}>{t.statuses[s]}</button>
        ))}
      </div>
      {failed ? <ErrorBox onRetry={load} /> : !orders ? <Loader /> : orders.length === 0 ? <Empty title={t.noOrders} /> : (
        orders.map((o) => (
          <div key={o.id} className="card order">
            <div className="row-between"><b>{FLAGS[o.country ?? 'uz']} #{o.id}</b><StatusBadge status={o.status} /></div>
            <div className="muted small">{new Date(o.created_at).toLocaleString(lang === 'ru' ? 'ru-RU' : 'uz-UZ')}</div>
            <div className="order-items">
              {o.items.map((i, n) => <div key={n}>{pick(i, 'name', lang)} × {i.qty} — {formatPrice(i.price * i.qty, lang, o.country)}</div>)}
            </div>
            <div className="row-between"><span>{t.total}</span><b>{formatPrice(o.total, lang, o.country)}</b></div>
            <div className="contact">
              <div>👤 {o.customer_name}{o.tg_username && <> · <a href={`https://t.me/${o.tg_username}`}>@{o.tg_username}</a></>}</div>
              <div>📞 <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a></div>
              <div>📍 {o.address}</div>
              {o.comment && <div>💬 {o.comment}</div>}
            </div>
            {o.receipt_url ? (
              <a className="receipt-link" href={o.receipt_url} target="_blank" rel="noreferrer">
                <img className="receipt-thumb" src={o.receipt_url} alt={t.receipt} /> {t.viewReceipt}
              </a>
            ) : (
              <div className="muted small">🧾 {t.noReceipt}</div>
            )}
            <select value={o.status} onChange={(e) => change(o, e.target.value as OrderStatus)}>
              {STATUSES.map((s) => <option key={s} value={s}>{t.statuses[s]}</option>)}
            </select>
          </div>
        ))
      )}
    </>
  )
}

function ProductsAdmin() {
  const { t, lang, reloadCatalog } = useStore()
  const { push } = useNav()
  const [products, setProducts] = useState<Product[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    api.admin.products().then((d) => setProducts(d.products)).catch(() => setFailed(true))
  }, [])
  useEffect(load, [load])

  const onSaved = () => {
    load()
    reloadCatalog()
  }

  return (
    <>
      <button className="btn" onClick={() => push({ name: 'productForm', onSaved })}>+ {t.newProduct}</button>
      {failed ? <ErrorBox onRetry={load} /> : !products ? <Loader /> : products.length === 0 ? <Empty title={t.emptyShop} /> : (
        <div className="card list">
          {products.map((p) => (
            <div key={p.id} className="cart-row clickable" onClick={() => push({ name: 'productForm', product: p, onSaved })}>
              <div className="cart-thumb"><Thumb src={p.image_url} alt="" /></div>
              <div className="cart-info">
                <div className="product-name">{pick(p, 'name', lang)}</div>
                <div className="price">
                  {[p.price !== null && `${FLAGS.uz} ${formatPrice(p.price, lang, 'uz')}`, p.price_kr !== null && `${FLAGS.kr} ${formatPrice(p.price_kr, lang, 'kr')}`].filter(Boolean).join('  ·  ')}
                </div>
                {!p.in_stock && <span className="badge badge-cancelled">{t.outOfStock}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

function CategoriesAdmin() {
  const { t, categories, reloadCatalog, toast } = useStore()
  const [draft, setDraft] = useState<Partial<Category>>({ name_uz: '', name_ru: '', sort: 0 })
  const [busy, setBusy] = useState(false)

  async function save(c: Partial<Category>) {
    setBusy(true)
    try {
      await api.admin.saveCategory(c)
      if (!c.id) setDraft({ name_uz: '', name_ru: '', sort: 0 })
      reloadCatalog()
      toast(t.saved)
    } catch {
      toast(t.error)
    } finally {
      setBusy(false)
    }
  }

  async function remove(c: Category) {
    if (!(await confirmAction(t.confirmDelete))) return
    try {
      await api.admin.deleteCategory(c.id)
      reloadCatalog()
      toast(t.deleted)
    } catch {
      toast(t.error)
    }
  }

  return (
    <>
      <div className="card form">
        <b>{t.newCategory}</b>
        <label>{t.nameUz}<input value={draft.name_uz} onChange={(e) => setDraft({ ...draft, name_uz: e.target.value })} /></label>
        <label>{t.nameRu}<input value={draft.name_ru} onChange={(e) => setDraft({ ...draft, name_ru: e.target.value })} /></label>
        <button className="btn" disabled={busy || !draft.name_uz?.trim() || !draft.name_ru?.trim()} onClick={() => save(draft)}>{t.add}</button>
      </div>
      {categories.length > 0 && (
        <div className="card list">
          {categories.map((c) => <CategoryRow key={c.id} c={c} onSave={save} onDelete={remove} />)}
        </div>
      )}
    </>
  )
}

function CategoryRow({ c, onSave, onDelete }: { c: Category; onSave: (c: Category) => void; onDelete: (c: Category) => void }) {
  const { t } = useStore()
  const [v, setV] = useState(c)
  const changed = v.name_uz !== c.name_uz || v.name_ru !== c.name_ru || v.sort !== c.sort
  return (
    <div className="cat-row">
      <input value={v.name_uz} onChange={(e) => setV({ ...v, name_uz: e.target.value })} aria-label={t.nameUz} />
      <input value={v.name_ru} onChange={(e) => setV({ ...v, name_ru: e.target.value })} aria-label={t.nameRu} />
      <input className="sort" type="number" value={v.sort} onChange={(e) => setV({ ...v, sort: Number(e.target.value) })} aria-label={t.sortOrder} />
      {changed ? (
        <button className="btn btn-sm" onClick={() => onSave(v)}>{t.save}</button>
      ) : (
        <button className="icon-btn" onClick={() => onDelete(c)} aria-label={t.delete}><IconTrash /></button>
      )}
    </div>
  )
}

function PaymentAdmin() {
  const { t } = useStore()
  const [all, setAll] = useState<Record<Country, PaymentSettings> | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    api.settings().then((d) => setAll(d.payments)).catch(() => setFailed(true))
  }, [])
  useEffect(load, [load])

  if (failed) return <ErrorBox onRetry={load} />
  if (!all) return <Loader />
  return (
    <>
      <p className="muted small">{t.paymentHint}</p>
      <PaymentCardForm country="uz" title={`${FLAGS.uz} ${t.countryUz}`} initial={all.uz} />
      <PaymentCardForm country="kr" title={`${FLAGS.kr} ${t.countryKr}`} initial={all.kr} />
    </>
  )
}

function PaymentCardForm({ country, title, initial }: { country: Country; title: string; initial: PaymentSettings }) {
  const { t, toast } = useStore()
  const [p, setP] = useState(initial)
  const [busy, setBusy] = useState(false)

  async function save() {
    setBusy(true)
    try {
      setP((await api.admin.savePayment(country, p)).payment)
      haptic('medium')
      toast(t.saved)
    } catch {
      toast(t.error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card form">
      <b>{title}</b>
      <label>{t.cardNumber}
        <input value={p.card_number} inputMode="numeric" placeholder={country === 'kr' ? '000-0000-0000-00' : '8600 0000 0000 0000'}
          onChange={(e) => setP({ ...p, card_number: e.target.value })} />
      </label>
      <label>{country === 'kr' ? t.bankName : t.cardType}<input value={p.card_type} onChange={(e) => setP({ ...p, card_type: e.target.value })} /></label>
      <label>{t.cardHolder}<input value={p.card_holder} onChange={(e) => setP({ ...p, card_holder: e.target.value })} /></label>
      <button className="btn" disabled={busy} onClick={save}>{t.save}</button>
    </div>
  )
}

const EMPTY_BANNER: Partial<Banner> = { image_url: '', title_uz: '', title_ru: '', category_id: null, country: null, sort: 0, active: true }

function BannersAdmin() {
  const { t, lang, categories, reloadCatalog, toast } = useStore()
  const [list, setList] = useState<Banner[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [draft, setDraft] = useState<Partial<Banner>>(EMPTY_BANNER)
  const [uploading, setUploading] = useState(false)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    setFailed(false)
    api.admin.banners().then((d) => setList(d.banners)).catch(() => setFailed(true))
  }, [])
  useEffect(load, [load])

  async function upload(file?: File) {
    if (!file) return
    setUploading(true)
    try {
      const { url } = await api.admin.upload(await resizeImage(file, 1600))
      setDraft((d) => ({ ...d, image_url: url }))
    } catch {
      toast(t.error)
    } finally {
      setUploading(false)
    }
  }

  async function save(b: Partial<Banner>) {
    setBusy(true)
    try {
      await api.admin.saveBanner(b)
      if (!b.id) setDraft(EMPTY_BANNER)
      load()
      reloadCatalog()
      haptic('medium')
      toast(t.saved)
    } catch {
      toast(t.error)
    } finally {
      setBusy(false)
    }
  }

  async function remove(b: Banner) {
    if (!(await confirmAction(t.confirmDelete))) return
    try {
      await api.admin.deleteBanner(b.id)
      load()
      reloadCatalog()
      toast(t.deleted)
    } catch {
      toast(t.error)
    }
  }

  const countryLabel = (c: Country | null) => (c ? `${FLAGS[c]} ${c === 'uz' ? t.countryUz : t.countryKr}` : t.bothCountries)

  return (
    <>
      <div className="card form">
        <b>{t.newBanner}</b>
        <label className="banner-preview file-btn">
          {draft.image_url ? <img src={draft.image_url} alt="" /> : <span>{uploading ? t.uploading : t.bannerImage}</span>}
          <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
        </label>
        <label>{t.titleUz}<input value={draft.title_uz} onChange={(e) => setDraft({ ...draft, title_uz: e.target.value })} /></label>
        <label>{t.titleRu}<input value={draft.title_ru} onChange={(e) => setDraft({ ...draft, title_ru: e.target.value })} /></label>
        <label>{t.openCategory}
          <select value={draft.category_id ?? ''} onChange={(e) => setDraft({ ...draft, category_id: e.target.value ? Number(e.target.value) : null })}>
            <option value="">{t.noLink}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{pick(c, 'name', lang)}</option>)}
          </select>
        </label>
        <label>{t.showIn}
          <select value={draft.country ?? ''} onChange={(e) => setDraft({ ...draft, country: (e.target.value || null) as Country | null })}>
            <option value="">{t.bothCountries}</option>
            <option value="uz">{countryLabel('uz')}</option>
            <option value="kr">{countryLabel('kr')}</option>
          </select>
        </label>
        <button className="btn" disabled={busy || uploading || !draft.image_url} onClick={() => save(draft)}>{t.add}</button>
      </div>

      {failed ? <ErrorBox onRetry={load} /> : !list ? <Loader /> : list.length === 0 ? (
        <p className="muted small">{t.noBanners}</p>
      ) : (
        <div className="card list">
          {list.map((b) => (
            <div key={b.id} className={b.active ? 'banner-admin' : 'banner-admin off'}>
              <img src={b.image_url} alt="" />
              <div className="row-between">
                <span className="small">
                  {pick(b, 'title', lang) || '—'} · {countryLabel(b.country)}
                  {b.category_id && ` · ${pick(categories.find((c) => c.id === b.category_id) ?? { name_uz: '' }, 'name', lang)}`}
                </span>
                <span className={b.active ? 'badge badge-done' : 'badge badge-cancelled'}>{b.active ? t.active : t.hidden}</span>
              </div>
              <div className="row-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => save({ ...b, active: !b.active })}>{b.active ? t.hide : t.show}</button>
                <button className="icon-btn" onClick={() => remove(b)} aria-label={t.delete}><IconTrash /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
