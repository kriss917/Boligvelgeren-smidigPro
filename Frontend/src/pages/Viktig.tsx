import { ArrowUpToLine, BedDouble, Check, Fence, Mountain, Sun, Wallet, type LucideIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { KRITERIER, ledigeBoliger, type KriteriumId } from '../data/boliger'
import { BackLink } from '../components/BackLink'
import { Button } from '../components/Button'
import { PageTitle } from '../components/PageTitle'
import { match } from '../lib/match'
import { useApp } from '../state/context'

const IKON: Record<KriteriumId, LucideIcon> = {
  sol: Sun,
  utsikt: Mountain,
  balkong: Fence,
  hoy: ArrowUpToLine,
  pris: Wallet,
  rom: BedDouble,
}

export function Viktig() {
  const { kriterier, toggleKriterium } = useApp()
  const navigate = useNavigate()
  const antall = ledigeBoliger.filter((b) => match(b, kriterier).passer).length

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to="/" />
      <PageTitle undertekst="Velg det som betyr mest. Du kan endre valgene senere.">Hva er viktig for deg?</PageTitle>

      <fieldset>
        <legend className="sr-only">Kriterier</legend>
        <ul className="flex flex-col gap-3">
          {KRITERIER.map((k) => {
            const valgt = kriterier.includes(k.id)
            const Ikon = IKON[k.id]
            return (
              <li key={k.id}>
                <label
                  className={`flex min-h-18 cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition-colors has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary ${
                    valgt ? 'border-primary bg-mint' : 'border-line bg-surface hover:border-muted'
                  }`}
                >
                  <input type="checkbox" className="sr-only" checked={valgt} onChange={() => toggleKriterium(k.id)} />
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${valgt ? 'bg-primary text-surface' : 'bg-sand text-primary'}`}
                  >
                    <Ikon size={22} aria-hidden />
                  </span>
                  <span className="flex-1">
                    <span className="block text-lg font-bold">{k.navn}</span>
                    <span className="block text-muted">{k.beskrivelse}</span>
                  </span>
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-lg border-2 ${
                      valgt ? 'border-primary bg-primary text-surface' : 'border-line bg-surface'
                    }`}
                    aria-hidden
                  >
                    {valgt && <Check size={18} strokeWidth={3} />}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <div className="sticky bottom-0 -mx-4 mt-6 border-t border-line bg-bg/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        <p className="mb-2 text-center font-semibold text-muted" aria-live="polite">
          {kriterier.length === 0
            ? 'Velg minst ett kriterium'
            : `${antall} av ${ledigeBoliger.length} boliger passer`}
        </p>
        <Button disabled={kriterier.length === 0} onClick={() => navigate('/passer')} full>
          Vis boliger
        </Button>
      </div>
    </div>
  )
}
