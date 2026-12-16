import { createContext, useContext } from 'react'
import type { Product } from './types.ts'

export type Tab = 'shop' | 'cart' | 'profile' | 'admin'

export type Screen =
  | { name: 'product'; id: number }
  | { name: 'checkout' }
  | { name: 'productForm'; product?: Product; onSaved: () => void }

export type Nav = {
  tab: Tab
  setTab: (t: Tab) => void
  push: (s: Screen) => void
  pop: () => void
}

export const NavCtx = createContext<Nav | null>(null)

export function useNav() {
  const n = useContext(NavCtx)
  if (!n) throw new Error('NavCtx missing')
  return n
}
