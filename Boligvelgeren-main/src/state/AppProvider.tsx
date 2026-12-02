import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import type { KriteriumId } from '../data/boliger'
import { AppContext, type AppState, type Filter, type Innsending } from './context'
import { Toast } from '../components/Toast'
import { RingOssModal } from '../components/RingOssModal'

const STANDARD_FILTER: Filter = {
  rom: [],
  prisMin: null,
  prisMaks: null,
  sorter: 'pris-lav',
  bygg: [],
  retning: [],
  etasjeMin: null,
  kvmMin: null,
  balkong: false,
  utsikt: false,
}

// Bevisst ingen localStorage: hver testperson skal starte blankt.
export function AppProvider({ children }: { children: ReactNode }) {
  const [kriterier, setKriterier] = useState<KriteriumId[]>([])
  const [valgte, setValgte] = useState<string[]>([])
  const [filter, setFilterState] = useState<Filter>(STANDARD_FILTER)
  const [innsending, setInnsending] = useState<Innsending | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [ringOss, setRingOss] = useState(false)
  const toastTimer = useRef<number | undefined>(undefined)

  const visToast = useCallback((melding: string) => {
    window.clearTimeout(toastTimer.current)
    setToast(melding)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const verdi = useMemo<AppState>(
    () => ({
      kriterier,
      toggleKriterium: (id) =>
        setKriterier((k) => (k.includes(id) ? k.filter((x) => x !== id) : [...k, id])),

      valgte,
      erValgt: (id) => valgte.includes(id),
      toggleValgt: (id) =>
        setValgte((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id])),
      leggTilValgt: (id) => setValgte((v) => (v.includes(id) ? v : [...v, id])),
      fjernValgt: (id) => setValgte((v) => v.filter((x) => x !== id)),

      filter,
      setFilter: (f) => setFilterState((gammel) => ({ ...gammel, ...f })),
      nullstillFilter: () => setFilterState((gammel) => ({ ...STANDARD_FILTER, sorter: gammel.sorter })),
      innsending,
      sendInteresse: (navn, telefon) => {
        setInnsending({ navn, telefon, ids: valgte })
        setValgte([])
      },

      reset: () => {
        setKriterier([])
        setValgte([])
        setFilterState(STANDARD_FILTER)
        setInnsending(null)
        setRingOss(false)
      },

      visToast,
      apneRingOss: () => setRingOss(true),
    }),
    [kriterier, valgte, filter, innsending, visToast],
  )

  return (
    <AppContext.Provider value={verdi}>
      {children}
      <Toast melding={toast} />
      {ringOss && <RingOssModal onLukk={() => setRingOss(false)} />}
    </AppContext.Provider>
  )
}
