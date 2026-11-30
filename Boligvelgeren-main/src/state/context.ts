import { createContext, useContext } from 'react'
import type { KriteriumId } from '../data/boliger'

export type Sortering = 'pris-lav' | 'pris-hoy' | 'storst' | 'etasje'

export interface Filter {
  /** Valgte romantall; 4 betyr «4+». Tom liste = alle */
  rom: number[]
  prisMaks: number | null
  sorter: Sortering
}

export interface Innsending {
  navn: string
  telefon: string
  ids: string[]
}

export interface AppState {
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
