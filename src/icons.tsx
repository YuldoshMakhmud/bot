// Oddiy chiziqli ikonkalar (SVG), tashqi kutubxonasiz.
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export const IconShop = () => (
  <svg viewBox="0 0 24 24" {...P}><path d="M3 9l1.5-5h15L21 9" /><path d="M4 9v11h16V9" /><path d="M9 20v-6h6v6" /></svg>
)
export const IconCart = () => (
  <svg viewBox="0 0 24 24" {...P}><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 7H6" /></svg>
)
export const IconUser = () => (
  <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>
)
export const IconSettings = () => (
  <svg viewBox="0 0 24 24" {...P}><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>
)
export const IconSearch = () => (
  <svg viewBox="0 0 24 24" {...P}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
)
export const IconImage = () => (
  <svg viewBox="0 0 24 24" {...P}><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></svg>
)
export const IconBack = () => (
  <svg viewBox="0 0 24 24" {...P}><path d="M15 18l-6-6 6-6" /></svg>
)
export const IconTrash = () => (
  <svg viewBox="0 0 24 24" {...P}><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" /></svg>
)
export const IconCheck = () => (
  <svg viewBox="0 0 24 24" {...P}><path d="M20 6L9 17l-5-5" /></svg>
)
export const IconCopy = () => (
  <svg viewBox="0 0 24 24" {...P}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>
)
