export type Country = 'uz' | 'kr'

export type Banner = {
  id: number
  image_url: string
  title_uz: string
  title_ru: string
  category_id: number | null
  country: Country | null // null = ikkala davlatda
  sort: number
  active: boolean
}

export type Category = { id: number; name_uz: string; name_ru: string; sort: number }

export type Product = {
  id: number
  category_id: number | null
  name_uz: string
  name_ru: string
  description_uz: string
  description_ru: string
  price: number | null // O'zbekiston, so'm (null = sotilmaydi)
  price_kr: number | null // Koreya, won
  image_url: string | null
  in_stock: boolean
  is_top?: boolean // 🔥 Top
  is_new?: boolean // 🆕 Yangi
  old_price?: number | null // chegirmadan oldingi narx (so'm)
  old_price_kr?: number | null // chegirmadan oldingi narx (won)
  // Faqat kiyim do'konida (/ilgak)
  color_uz?: string
  color_ru?: string
  sizes?: string // vergul bilan: S,M,L,XL
}

export type OrderStatus = 'new' | 'confirmed' | 'delivering' | 'done' | 'cancelled'

export type OrderItem = { id: number; name_uz: string; name_ru: string; price: number; qty: number }

export type Order = {
  id: number
  tg_user_id: number
  tg_username: string | null
  customer_name: string
  phone: string
  address: string
  comment: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  created_at: string
  receipt_url?: string | null
  country?: Country
}

export type PaymentSettings = { card_number: string; card_type: string; card_holder: string }
