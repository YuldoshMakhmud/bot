export type Stage = 'new' | 'talk' | 'offer' | 'pay' | 'won' | 'lost'
export type Log = { t: number; k: string; x: string }
export type Lead = {
  id: string; n: string; ph: string; tg: string; src: string; stage: Stage; val: number; want: string
  own: string; at: number; mv: number; log: Log[]; demo?: boolean
}
export type Task = { id: string; x: string; d: string; h: string; lid: string; done: number; demo?: boolean }
export type Crm = {
  shop: string; til: 'uz' | 'ru'; goal: number; morning: boolean; evening: boolean; team: string[]
  leads: Lead[]; tasks: Task[]
}
export const MAX: { leads: number; tasks: number; log: number }
export const STAGES: Stage[]
export const HELP: Record<'uz' | 'ru', string>
export function dayOf(t?: number): string
export function evening(d: Crm, now?: number): string
export function morning(d: Crm, now?: number): string
export function isCommand(raw: string): boolean
export function run(d: Crm, raw: string, now?: number): { text: string; changed?: unknown } | null
