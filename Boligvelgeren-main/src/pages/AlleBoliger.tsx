import { useMemo, useState } from 'react'
import { ArrowUpDown, ListChecks, Wallet } from 'lucide-react'
import { ledigeBoliger } from '../data/boliger'
import { BoligGrid, BoligKort } from '../components/BoligKort'
import { Button } from '../components/Button'
import { Chip, FilterChip } from '../components/Chip'
import { PageTitle } from '../components/PageTitle'
import { RingOss } from '../components/RingOss'
import { ValgtBar } from '../components/ValgtBar'
import { useApp, type Sortering } from '../state/context'

const PRISVALG = [4_000_000, 5_000_000, 6_000_000, 7_000_000]
const SORTERING: { id: Sortering; tekst: string }[] = [
  { id: 'pris-lav', tekst: 'Lavest pris' },
  { id: 'pris-hoy', tekst: 'Høyest pris' },
  { id: 'storst', tekst: 'Størst først' },
  { id: 'etasje', tekst: 'Høyest etasje' },
]
const mill = (n: number) => `${n / 1_000_000} mill`

export function AlleBoliger() {
  const { filter, setFilter } = useApp()
  const [panel, setPanel] = useState<'pris' | 'sorter' | null>(null)

  const liste = useMemo(() => {
    const filtrert = ledigeBoliger.filter(
      (b) =>
        (filter.rom.length === 0 || filter.rom.includes(Math.min(b.rom, 4))) &&
        (filter.prisMaks === null || b.pris <= filter.prisMaks),
    )
    const sortert = [...filtrert]
    sortert.sort((a, b) => {
      switch (filter.sorter) {
        case 'pris-hoy':
          return b.pris - a.pris
        case 'storst':
          return b.kvm - a.kvm
        case 'etasje':
          return b.etasje - a.etasje || a.pris - b.pris
        default:
          return a.pris - b.pris
      }
    })
    return sortert
  }, [filter])

  const toggleRom = (n: number) =>
    setFilter({ rom: filter.rom.includes(n) ? filter.rom.filter((r) => r !== n) : [...filter.rom, n] })

  const harFilter = filter.rom.length > 0 || filter.prisMaks !== null
  const sorterTekst = SORTERING.find((s) => s.id === filter.sorter)!.tekst

  return (
    <>
      <PageTitle undertekst={`${ledigeBoliger.length} boliger – ingen innlogging nødvendig`}>Boliger til salgs</PageTitle>

      <div className="rounded-2xl bg-mint p-5">
        <p className="mb-3 font-semibold">Usikker på hvor du skal begynne? Fortell oss hva du ser etter.</p>
        <Button to="/viktig" icon={<ListChecks size={22} aria-hidden />} className="text-lg">
          Hva er viktig for deg?
        </Button>
      </div>

      <section aria-label="Filter" className="mt-8">
        <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1">
          <span className="shrink-0 pr-1 font-semibold text-muted">Rom</span>
          {[1, 2, 3, 4].map((n) => (
            <Chip key={n} active={filter.rom.includes(n)} onClick={() => toggleRom(n)} label={`${n === 4 ? '4 eller flere' : n} rom`}>
              {n === 4 ? '4+' : n}
            </Chip>
          ))}
          <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden />
          <FilterChip
            label="Pris maks"
            verdi={filter.prisMaks ? mill(filter.prisMaks) : undefined}
            apen={panel === 'pris'}
            onClick={() => setPanel(panel === 'pris' ? null : 'pris')}
            icon={<Wallet size={16} aria-hidden />}
          />
          <FilterChip
            label="Sorter"
            apen={panel === 'sorter'}
            onClick={() => setPanel(panel === 'sorter' ? null : 'sorter')}
            icon={<ArrowUpDown size={16} aria-hidden />}
          />
        </div>

        {panel === 'pris' && (
          <div className="animate-fade-in mt-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-3">
            <Chip active={filter.prisMaks === null} onClick={() => { setFilter({ prisMaks: null }); setPanel(null) }}>
              Alle priser
            </Chip>
            {PRISVALG.map((p) => (
              <Chip key={p} active={filter.prisMaks === p} onClick={() => { setFilter({ prisMaks: p }); setPanel(null) }}>
                Under {mill(p)}
              </Chip>
            ))}
          </div>
        )}
        {panel === 'sorter' && (
          <div className="animate-fade-in mt-3 flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-3">
            {SORTERING.map((s) => (
              <Chip key={s.id} active={filter.sorter === s.id} onClick={() => { setFilter({ sorter: s.id }); setPanel(null) }}>
                {s.tekst}
              </Chip>
            ))}
          </div>
        )}

        <div className="mt-4 mb-3 flex min-h-11 items-center justify-between gap-2 text-muted">
          <p>
            Viser <strong className="text-ink">{liste.length}</strong> boliger · {sorterTekst.toLowerCase()}
          </p>
          {harFilter && (
            <button
              type="button"
              onClick={() => setFilter({ rom: [], prisMaks: null })}
              className="min-h-11 font-semibold text-primary underline underline-offset-4"
            >
              Nullstill filter
            </button>
          )}
        </div>
      </section>

      {liste.length > 0 ? (
        <BoligGrid>
          {liste.map((b) => (
            <BoligKort key={b.id} bolig={b} />
          ))}
        </BoligGrid>
      ) : (
        <div className="rounded-2xl bg-sand p-6 text-center">
          <p className="text-lg font-bold">Ingen boliger med disse filtrene</p>
          <p className="mt-1 text-muted">Prøv et annet romantall eller en høyere pris.</p>
        </div>
      )}

      <RingOss />
      <ValgtBar />
    </>
  )
}
