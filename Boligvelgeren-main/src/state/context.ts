import { createContext, useContext } from 'react'
import type { KriteriumId, Bygg, Retning } from '../data/boliger'

export type Sortering = 'pris-lav' | 'pris-hoy' | 'storst' | 'etasje'

export interface Filter {
  rom: number[]
  prisMin: number | null
  prisMaks: number | null
  sorter: Sortering
  bygg: Bygg[]
  retning: Retning[]
  etasjeMin: number | null
  kvmMin: number | null
  balkong: boolean
  utsikt: boolean
}

export interface Innsending {
  navn: string
  telefon: string
  ids: string[]
}

export interface AppState {
  nullstillFilter: () => void
  kriterier: KriteriumId[]
  toggleKriterium: (id: KriteriumId) => void

  valgte: string[]
  erValgt: (id: string) => boolean
  toggleValgt: (id: string) => void
  leggTilValgt: (id: string) => void
  fjernValgt: (id: string) => void

  filter: Filter
  setFilter: (f: Partial<Filter>) => void

  innsending: Innsending | null
  sendInteresse: (navn: string, telefon: string) => void

  /** Nullstiller alt (for testleder mellom testpersoner) */
  reset: () => void

  visToast: (melding: string) => void
  apneRingOss: () => void
}

export const AppContext = createContext<AppState | null>(null)

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp må brukes inne i <AppProvider>')
  return ctx
}

/** Brukes på knapper som ikke er bygget i prototypen */
export const IKKE_MED = 'Ikke med i prototypen'