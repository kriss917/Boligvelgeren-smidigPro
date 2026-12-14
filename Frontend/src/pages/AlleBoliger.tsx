import { useMemo, useState, type ReactNode } from 'react'
import { ArrowUpDown, ListChecks, SlidersHorizontal, Wallet } from 'lucide-react'
import { BYGG, ledigeBoliger, type Retning } from '../data/boliger'
import { antallFlereFiltre, passerFilter, toggle } from '../lib/filter'
import { BoligGrid, BoligKort } from '../components/BoligKort'
import { Button } from '../components/Button'
import { Chip, FilterChip } from '../components/Chip'
import { PageTitle } from '../components/PageTitle'
import { PrisSlider } from '../components/PrisSlider'
import { ValgtBar } from '../components/ValgtBar'
import { useApp, type Sortering } from '../state/context'
import {Link} from "react-router-dom";

const PRISVALG = [4_000_000, 5_000_000, 6_000_000, 7_000_000]
const SORTERING: { id: Sortering; tekst: string }[] = [
  { id: 'pris-lav', tekst: 'Lavest pris' },
  { id: 'pris-hoy', tekst: 'Høyest pris' },
  { id: 'storst', tekst: 'Størst først' },
  { id: 'etasje', tekst: 'Høyest etasje' },
]
const mill = (n: number) => `${(n / 1_000_000).toLocaleString('nb-NO')} mill`

const RETNINGER: { id: Retning; tekst: string }[] = [
  { id: 'øst', tekst: 'Morgensol (øst)' },
  { id: 'sør', tekst: 'Sol hele dagen (sør)' },
  { id: 'vest', tekst: 'Kveldssol (vest)' },
]
const ETASJEVALG = [2, 3, 4]
const KVMVALG = [50, 70, 90]

function FilterGruppe({ tittel, children }: { tittel: string; children: ReactNode }) {
  return (
      <fieldset>
        <legend className="mb-2 font-semibold text-muted">{tittel}</legend>
        <div className="flex flex-wrap gap-2">{children}</div>
      </fieldset>
  )
}

export function AlleBoliger() {
  const { filter, setFilter, nullstillFilter } = useApp()
  const [panel, setPanel] = useState<'pris' | 'sorter' | 'flere' | null>(null)

  const liste = useMemo(() => {
    const filtrert = ledigeBoliger.filter((b) => passerFilter(b, filter))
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

  const antallFlere = antallFlereFiltre(filter)
  const harPrisFilter = filter.prisMin !== null || filter.prisMaks !== null
  const harFilter = filter.rom.length > 0 || harPrisFilter || antallFlere > 0

  const prisTekst =
      filter.prisMin !== null && filter.prisMaks !== null
          ? `${mill(filter.prisMin)}–${mill(filter.prisMaks)}`
          : filter.prisMin !== null
              ? `fra ${mill(filter.prisMin)}`
              : filter.prisMaks !== null
                  ? `maks ${mill(filter.prisMaks)}`
                  : undefined

  const sorterTekst = SORTERING.find((s) => s.id === filter.sorter)!.tekst

  return (
      <>
        <PageTitle undertekst={`${ledigeBoliger.length} boliger – ingen innlogging nødvendig`}>Boliger til salgs</PageTitle>

        <div className="rounded-3xl bg-mint p-4 ">
          <p className="mb-3 font-semibold">Usikker på hvor du skal begynne? Fortell oss hva du ser etter.</p>
          <Button to="/viktig" icon={<ListChecks size={22} aria-hidden />}>
            Hva er viktig for deg?
          </Button>
        </div>

        {/* Filter: chips øverst, og et panel som åpnes under når man trykker på en FilterChip */}
        <section aria-label="Filter" className="mt-8">
          <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 py-1">
            <span className="shrink-0 pr-1 font-semibold text-muted">Rom</span>
            {[1, 2, 3, 4].map((n) => (
                <Chip key={n} active={filter.rom.includes(n)} onClick={() => toggleRom(n)} label={`${n === 4 ? '4 eller flere' : n} rom`}>
                  {n === 4 ? '4+' : n}
                </Chip>
            ))}
            <span className="mx-1 h-6 w-px shrink-0 bg-line" aria-hidden />
            <FilterChip
                label="Flere filtre"
                verdi={antallFlere > 0 ? String(antallFlere) : undefined}
                apen={panel === 'flere'}
                onClick={() => setPanel(panel === 'flere' ? null : 'flere')}
                icon={<SlidersHorizontal size={16} aria-hidden />}
            />
            <FilterChip
                label="Pris"
                verdi={prisTekst}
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

          {panel === 'flere' && (
              <div className="animate-fade-in mt-3 space-y-5 rounded-2xl border border-line bg-surface p-4">
                <FilterGruppe tittel="Bygg">
                  {BYGG.map((b) => (
                      <Chip key={b} active={filter.bygg.includes(b)} onClick={() => setFilter({ bygg: toggle(filter.bygg, b) })}>
                        Bygg {b}
                      </Chip>
                  ))}
                </FilterGruppe>

                <FilterGruppe tittel="Sol">
                  {RETNINGER.map((r) => (
                      <Chip
                          key={r.id}
                          active={filter.retning.includes(r.id)}
                          onClick={() => setFilter({ retning: toggle(filter.retning, r.id) })}
                      >
                        {r.tekst}
                      </Chip>
                  ))}
                </FilterGruppe>

                <FilterGruppe tittel="Etasje">
                  <Chip active={filter.etasjeMin === null} onClick={() => setFilter({ etasjeMin: null })}>
                    Alle
                  </Chip>
                  {ETASJEVALG.map((e) => (
                      <Chip key={e} active={filter.etasjeMin === e} onClick={() => setFilter({ etasjeMin: e })}>
                        {e === 4 ? 'Øverste (4.)' : `${e}. og høyere`}
                      </Chip>
                  ))}
                </FilterGruppe>

                <FilterGruppe tittel="Størrelse">
                  <Chip active={filter.kvmMin === null} onClick={() => setFilter({ kvmMin: null })}>
                    Alle
                  </Chip>
                  {KVMVALG.map((k) => (
                      <Chip key={k} active={filter.kvmMin === k} onClick={() => setFilter({ kvmMin: k })}>
                        Minst {k} m²
                      </Chip>
                  ))}
                </FilterGruppe>

                <FilterGruppe tittel="Må ha">
                  <Chip active={filter.balkong} onClick={() => setFilter({ balkong: !filter.balkong })}>
                    Balkong
                  </Chip>
                  <Chip active={filter.utsikt} onClick={() => setFilter({ utsikt: !filter.utsikt })}>
                    Utsikt
                  </Chip>
                </FilterGruppe>

                <Button variant="liten" onClick={() => setPanel(null)}>Vis {liste.length} boliger</Button>
              </div>
          )}
          {panel === 'pris' && (
              <div className="animate-fade-in mt-3 space-y-4 rounded-2xl border border-line bg-surface p-4">
                <PrisSlider
                    min={filter.prisMin}
                    maks={filter.prisMaks}
                    onChange={(a, b) => setFilter({ prisMin: a, prisMaks: b })}
                />
                <div className="flex flex-wrap gap-2">
                  <Chip active={!harPrisFilter} onClick={() => setFilter({ prisMin: null, prisMaks: null })}>
                    Alle priser
                  </Chip>
                  {PRISVALG.map((p) => (
                      <Chip
                          key={p}
                          active={filter.prisMin === null && filter.prisMaks === p}
                          onClick={() => setFilter({ prisMin: null, prisMaks: p })}
                      >
                        Under {mill(p)}
                      </Chip>
                  ))}
                </div>
                <Button variant="liten" onClick={() => setPanel(null)}>Vis {liste.length} boliger</Button>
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
                    onClick={nullstillFilter}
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
                  <Link to={`/bolig/${b.id}`} >
                  <BoligKort key={b.id} bolig={b} />
                  </Link>
              ))}
            </BoligGrid>
        ) : (
            <div className="rounded-2xl bg-sand p-6 text-center">
              <p className="text-lg font-bold">Ingen boliger med disse filtrene</p>
              <p className="mt-1 text-muted">Prøv å fjerne noen av filtrene.</p>
            </div>
        )}
        <ValgtBar />
      </>
  )
}