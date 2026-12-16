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

type TgWebApp = {
  initData: string
  initDataUnsafe: { user?: TgUser }
  colorScheme: 'light' | 'dark'
  ready: () => void
  expand: () => void
  close: () => void
  HapticFeedback?: { impactOccurred: (style: 'light' | 'medium' | 'heavy') => void }
  MainButton: {
    setText: (text: string) => void
    show: () => void
    hide: () => void
    onClick: (cb: () => void) => void
    offClick: (cb: () => void) => void
  }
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
}

export function getUser(): TgUser | undefined {
  return tg?.initDataUnsafe.user
}

export function haptic(style: 'light' | 'medium' | 'heavy' = 'light') {
  tg?.HapticFeedback?.impactOccurred(style)
}
