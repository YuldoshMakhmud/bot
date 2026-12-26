import { useState } from 'react'
import { api, isIlgak, resizeImage } from '../api.ts'
import { Thumb } from '../components.tsx'
import { pick } from '../i18n.ts'
import { useNav } from '../nav.ts'
import { useStore } from '../store.tsx'
import { confirmAction, notify } from '../telegram.ts'
import type { Product } from '../types.ts'

const EMPTY: Partial<Product> = {
  name_uz: '', name_ru: '', description_uz: '', description_ru: '',
  price: null, price_kr: null, image_url: null, in_stock: true, category_id: null,
  is_top: false, is_new: true, old_price: null, old_price_kr: null,
  ...(isIlgak && { color_uz: '', color_ru: '', sizes: 'S,M,L,XL' }),
}

export default function ProductForm({ product, onSaved }: { product?: Product; onSaved: () => void }) {
  const { t, lang, categories, toast } = useStore()
  const { pop } = useNav()
  const [p, setP] = useState<Partial<Product>>(product ?? EMPTY)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }))

  async function upload(file?: File) {
    if (!file) return
    setUploading(true)
    try {
      const { url } = await api.admin.upload(await resizeImage(file, 1200, isIlgak))
      set('image_url', url)
    } catch {
      toast(t.error)
    } finally {
      setUploading(false)
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await api.admin.saveProduct(p)
      notify('success')
      toast(t.saved)
      onSaved()
      pop()
    } catch {
      notify('error')
      toast(t.error)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!product || !(await confirmAction(t.confirmDelete))) return
    try {
      await api.admin.deleteProduct(product.id)
      toast(t.deleted)
      onSaved()
      pop()
    } catch {
      toast(t.error)
    }
  }

  const hasPrice = p.price != null || p.price_kr != null
  const valid = p.name_uz?.trim() && p.name_ru?.trim() && hasPrice
  const priceInput = (v: string) => (v.trim() === '' ? null : Math.max(0, Math.round(Number(v))))

  return (
    <form className="page" onSubmit={save}>
      <h2 className="section-title">{product ? t.editProduct : t.newProduct}</h2>
      <div className="card form">
        <div className="photo-row">
          <div className="cart-thumb big"><Thumb src={p.image_url ?? null} alt="" /></div>
          <label className="btn btn-ghost btn-auto file-btn">
            {uploading ? t.uploading : t.uploadPhoto}
            <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        </div>
        <label>{t.nameUz}<input value={p.name_uz} onChange={(e) => set('name_uz', e.target.value)} /></label>
        <label>{t.nameRu}<input value={p.name_ru} onChange={(e) => set('name_ru', e.target.value)} /></label>
        {isIlgak && (
          <>
            <p className="muted small">{t.cutoutHint}</p>
            <label>{t.colorUz}<input value={p.color_uz ?? ''} onChange={(e) => set('color_uz', e.target.value)} /></label>
            <label>{t.colorRu}<input value={p.color_ru ?? ''} onChange={(e) => set('color_ru', e.target.value)} /></label>
            <label>{t.sizes}<input value={p.sizes ?? ''} placeholder="S,M,L,XL" onChange={(e) => set('sizes', e.target.value)} /></label>
          </>
        )}
        <div className="price-pair">
          <label>🇺🇿 {t.priceUz}<input type="number" inputMode="numeric" min={0} value={p.price ?? ''} onChange={(e) => set('price', priceInput(e.target.value))} /></label>
          <label>🇰🇷 {t.priceKr}<input type="number" inputMode="numeric" min={0} value={p.price_kr ?? ''} onChange={(e) => set('price_kr', priceInput(e.target.value))} /></label>
          <span className={hasPrice ? 'muted small' : 'small warn'}>{hasPrice ? t.priceHint : t.needPrice}</span>
        </div>
        <div className="price-pair">
          <label>🇺🇿 {t.oldPriceUz}<input type="number" inputMode="numeric" min={0} value={p.old_price ?? ''} onChange={(e) => set('old_price', priceInput(e.target.value))} /></label>
          <label>🇰🇷 {t.oldPriceKr}<input type="number" inputMode="numeric" min={0} value={p.old_price_kr ?? ''} onChange={(e) => set('old_price_kr', priceInput(e.target.value))} /></label>
          <span className="muted small">{t.oldPriceHint}</span>
        </div>
        <label>{t.category}
          <select value={p.category_id ?? ''} onChange={(e) => set('category_id', e.target.value ? Number(e.target.value) : null)}>
            <option value="">{t.noCategory}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{pick(c, 'name', lang)}</option>)}
          </select>
        </label>
        <label>{t.descUz}<textarea rows={3} value={p.description_uz} onChange={(e) => set('description_uz', e.target.value)} /></label>
        <label>{t.descRu}<textarea rows={3} value={p.description_ru} onChange={(e) => set('description_ru', e.target.value)} /></label>
        <label className="switch-row">
          <span>{t.markTop}</span>
          <input type="checkbox" checked={!!p.is_top} onChange={(e) => set('is_top', e.target.checked)} />
        </label>
        <label className="switch-row">
          <span>{t.markNew}</span>
          <input type="checkbox" checked={!!p.is_new} onChange={(e) => set('is_new', e.target.checked)} />
        </label>
        <label className="switch-row">
          <span>{t.inStock}</span>
          <input type="checkbox" checked={p.in_stock} onChange={(e) => set('in_stock', e.target.checked)} />
        </label>
      </div>
      <div className="sticky-bottom">
        <button className="btn" disabled={busy || uploading || !valid}>{t.save}</button>
        {product && <button type="button" className="btn btn-danger" onClick={remove}>{t.delete}</button>}
      </div>
    </form>
  )
}
