import { tg } from './telegram.ts'
import type { Banner, Category, Country, Order, OrderStatus, PaymentSettings, Product } from './types.ts'

/** Kiyim do'koni admini (/ilgak/admin) o'z jadvallari bilan ishlaydi, qolgan hamma joy asosiy do'kon. */
export const isIlgak = location.pathname.startsWith('/ilgak/admin')

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (isIlgak) path += (path.includes('?') ? '&' : '?') + 'shop=ilgak'
  const res = await fetch(path, {
    ...init,
    headers: {
      'content-type': 'application/json',
      authorization: `tma ${tg?.initData ?? ''}`,
      ...init.headers,
    },
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`)
  return data as T
}

const body = (b: unknown) => JSON.stringify(b)

export const api = {
  catalog: () => request<{ categories: Category[]; products: Product[]; banners: Banner[] }>('/api/catalog'),
  me: () => request<{ isAdmin: boolean }>('/api/me'),
  settings: () => request<{ payments: Record<Country, PaymentSettings> }>('/api/settings'),
  myOrders: () => request<{ orders: Order[] }>('/api/orders'),
  createOrder: (data: {
    items: { id: number; qty: number }[]
    name: string
    phone: string
    address: string
    comment: string
    receipt?: string
    country: Country
  }) => request<{ order: Order }>('/api/orders', { method: 'POST', body: body(data) }),

  admin: {
    products: () => request<{ products: Product[] }>('/api/admin/products'),
    saveProduct: (p: Partial<Product>) =>
      request<{ product: Product }>('/api/admin/products', { method: p.id ? 'PUT' : 'POST', body: body(p) }),
    deleteProduct: (id: number) => request('/api/admin/products?id=' + id, { method: 'DELETE' }),
    saveCategory: (c: Partial<Category>) =>
      request<{ category: Category }>('/api/admin/categories', { method: c.id ? 'PUT' : 'POST', body: body(c) }),
    deleteCategory: (id: number) => request('/api/admin/categories?id=' + id, { method: 'DELETE' }),
    orders: (status?: OrderStatus) =>
      request<{ orders: Order[] }>('/api/admin/orders' + (status ? '?status=' + status : '')),
    setStatus: (id: number, status: OrderStatus) =>
      request<{ order: Order }>('/api/admin/orders', { method: 'PATCH', body: body({ id, status }) }),
    savePayment: (country: Country, payment: PaymentSettings) =>
      request<{ payment: PaymentSettings }>('/api/admin/settings', { method: 'PUT', body: body({ country, payment }) }),
    banners: () => request<{ banners: Banner[] }>('/api/admin/banners'),
    saveBanner: (b: Partial<Banner>) =>
      request<{ banner: Banner }>('/api/admin/banners', { method: b.id ? 'PUT' : 'POST', body: body(b) }),
    deleteBanner: (id: number) => request('/api/admin/banners?id=' + id, { method: 'DELETE' }),
    upload: (data: string) => request<{ url: string }>('/api/admin/upload', { method: 'POST', body: body({ data }) }),
  },
}

/** Rasmni 1200px gacha kichraytirib, JPEG data URL qiladi. alpha: shaffof fon saqlanadi (WebP yoki PNG). */
export function resizeImage(file: File, max = 1200, alpha = false): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * k)
      canvas.height = Math.round(img.height * k)
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(img.src)
      resolve(canvas.toDataURL(alpha ? 'image/webp' : 'image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}
