import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowUpToLine, Check, Fence, FileText, Mountain, Receipt, Sun, X, type LucideIcon } from 'lucide-react'
import { finnBolig, finnKriterium, type Bolig as BoligType } from '../data/boliger'
import { BackLink } from '../components/BackLink'
import { Button } from '../components/Button'
import { Chip } from '../components/Chip'
import { HjerteKnapp } from '../components/HjerteKnapp'
import { RoomView } from '../components/RoomView'
import { Sammenligning } from '../components/Sammenligning'
import { StatusDot } from '../components/StatusDot'
import { etasje, kr, kvm } from '../lib/format'
import { useApp, IKKE_MED } from '../state/context'

export function Bolig() {
  const { id } = useParams()
  const bolig = finnBolig(id)

  if (!bolig) {
    return (
      <div className="mx-auto max-w-xl">
        <BackLink to="/" />
        <h1 className="text-3xl font-extrabold">Fant ikke boligen</h1>
        <p className="mt-2 mb-6 text-muted">Boligen «{id}» finnes ikke.</p>
        <Button to="/">Se alle boliger</Button>
      </div>
    )
  }
  // key: nullstill romfane når man bytter bolig
  return <BoligInnhold key={bolig.id} bolig={bolig} />
}

function BoligInnhold({ bolig }: { bolig: BoligType }) {
  const { erValgt, toggleValgt, leggTilValgt, valgte, visToast, kriterier } = useApp()
  const navigate = useNavigate()
  const [romIndex, setRomIndex] = useState(0)
  const rom = bolig.romliste[romIndex]
  const valgt = erValgt(bolig.id)
  const solgt = bolig.status === 'solgt'

  const nokkelinfo: { ikon: LucideIcon; navn: string; verdi: string }[] = [
    { ikon: Sun, navn: 'Sol', verdi: `${bolig.sol} (mot ${bolig.retning})` },
    { ikon: Mountain, navn: 'Utsikt', verdi: bolig.utsikt ?? 'Ingen spesiell utsikt' },
    { ikon: Fence, navn: 'Balkong', verdi: bolig.balkong ? kvm(bolig.balkong) : 'Nei' },
    { ikon: ArrowUpToLine, navn: 'Etasje', verdi: `${bolig.etasje}. av 4` },
    { ikon: Receipt, navn: 'Fellesutgifter', verdi: `${kr(bolig.fellesutgifter)}/mnd` },
  ]

  const valgteBoliger = valgte.map((v) => finnBolig(v)!).filter(Boolean)

  return (
    <div className="lg:grid lg:grid-cols-[1fr_340px] lg:items-start lg:gap-8">
      <div className="min-w-0">
        <BackLink />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-5xl font-extrabold tracking-tight">{bolig.id}</h1>
            <p className="mt-1 text-lg text-muted">
              {bolig.rom} rom · {kvm(bolig.kvm)} · {etasje(bolig.etasje)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold">{kr(bolig.pris)}</span>
              <StatusDot status={bolig.status} />
            </div>
          </div>
          {!solgt && <HjerteKnapp id={bolig.id} className="border border-line" />}
        </div>

        <section className="mt-6" aria-label="Rom">
          <div role="tablist" aria-label="Velg rom" className="no-scrollbar -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1">
            {bolig.romliste.map((r, i) => (
              <Chip key={r.navn} active={i === romIndex} onClick={() => setRomIndex(i)}>
                {r.navn}
              </Chip>
            ))}
          </div>
          <RoomView rom={rom} />
          <button
            type="button"
            onClick={() => visToast(IKKE_MED)}
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline underline-offset-4"
          >
            <FileText size={18} aria-hidden /> Se plantegning (PDF)
          </button>
        </section>

        <section className="mt-6" aria-labelledby="nokkelinfo">
          <h2 id="nokkelinfo" className="mb-3 text-2xl font-extrabold">
            Nøkkelinfo
          </h2>
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {nokkelinfo.map(({ ikon: Ikon, navn, verdi }) => (
              <div key={navn} className="flex items-center gap-3 bg-surface p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sand text-primary">
                  <Ikon size={20} aria-hidden />
                </span>
                <div>
                  <dt className="text-sm text-muted">{navn}</dt>
                  <dd className="font-bold">{verdi}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        {kriterier.length > 0 && (
          <section className="mt-6" aria-labelledby="dine-valg">
            <h2 id="dine-valg" className="mb-3 text-2xl font-extrabold">
              Dine valg
            </h2>
            <ul className="flex flex-wrap gap-2">
              {kriterier.map((kid) => {
                const k = finnKriterium(kid)
                const ok = k.oppfylt(bolig)
                return (
                  <li
                    key={kid}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold ${ok ? 'bg-mint text-primary' : 'bg-sand text-muted'}`}
                  >
                    {ok ? <Check size={16} strokeWidth={3} aria-hidden /> : <X size={16} aria-hidden />}
                    {k.navn}
                    <span className="sr-only">{ok ? '(oppfylt)' : '(ikke oppfylt)'}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {solgt ? (
          <p className="mt-8 rounded-2xl bg-sand p-4 font-semibold">Denne boligen er solgt.</p>
        ) : (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" onClick={() => toggleValgt(bolig.id)} aria-pressed={valgt}>
              {valgt ? 'Valgt ✓' : 'Velg bolig'}
            </Button>
            <Button
              onClick={() => {
                leggTilValgt(bolig.id)
                navigate('/meld-interesse')
              }}
            >
              Meld interesse
            </Button>
          </div>
        )}
      </div>

      <aside className="mt-10 hidden lg:sticky lg:top-24 lg:mt-12 lg:block" aria-labelledby="sammenlign-panel">
        <h2 id="sammenlign-panel" className="mb-3 text-xl font-extrabold">
          Dine valgte boliger ({valgteBoliger.length})
        </h2>
        {valgteBoliger.length >= 2 ? (
          <>
            <Sammenligning boliger={valgteBoliger} kompakt />
            <Button to="/sammenlign" variant="secondary" full className="mt-3">
              Åpne sammenligning
            </Button>
          </>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-line p-5 text-muted">
            {valgteBoliger.length === 1
              ? `Du har valgt ${valgteBoliger[0].id}. Velg én bolig til for å sammenligne.`
              : 'Velg minst to boliger for å sammenligne dem her.'}
          </p>
        )}
      </aside>
    </div>
  )
}
