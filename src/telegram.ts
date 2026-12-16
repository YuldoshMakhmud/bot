// Telegram WebApp SDK bilan ishlash uchun kichik yordamchi.
// SDK index.html ichida <script> orqali yuklanadi.

type TgUser = {
  id: number
  first_name: string
  last_name?: string
  username?: string
  language_code?: string
  photo_url?: string
}

type TgButton = {
  show: () => void
  hide: () => void
  onClick: (cb: () => void) => void
  offClick: (cb: () => void) => void
}

type TgWebApp = {
  initData: string
  initDataUnsafe: { user?: TgUser }
  colorScheme: 'light' | 'dark'
  ready: () => void
  expand: () => void
  close: () => void
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy') => void
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void
  }
  BackButton?: TgButton
  setHeaderColor?: (color: string) => void
  setBackgroundColor?: (color: string) => void
  setBottomBarColor?: (color: string) => void
  showConfirm?: (message: string, cb: (ok: boolean) => void) => void
}

declare global {
  interface Window {
    Telegram?: { WebApp: TgWebApp }
  }
}

export const tg: TgWebApp | undefined = window.Telegram?.WebApp

/** Telegram ichida ochilganmi (brauzerda emas)? */
export const insideTelegram = Boolean(tg?.initData)

export function initTelegram() {
  if (!tg) return
  tg.ready()
  tg.expand()
  // Do'kon dizayni har doim oq fonda
  try {
    tg.setHeaderColor?.('#ffffff')
    tg.setBackgroundColor?.('#ffffff')
    tg.setBottomBarColor?.('#ffffff')
  } catch {
    /* eski Telegram versiyalari */
  }
}

export function getUser(): TgUser | undefined {
  return tg?.initDataUnsafe.user
}

export function haptic(style: 'light' | 'medium' | 'heavy' = 'light') {
  tg?.HapticFeedback?.impactOccurred(style)
}

export function notify(type: 'error' | 'success' | 'warning') {
  tg?.HapticFeedback?.notificationOccurred(type)
}

/** Telegram'ning o'z tasdiqlash oynasi, brauzerda esa window.confirm. */
export function confirmAction(message: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (tg?.showConfirm && insideTelegram) tg.showConfirm(message, resolve)
    else resolve(window.confirm(message))
  })
}
