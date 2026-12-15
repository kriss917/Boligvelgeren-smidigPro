import { Link } from 'react-router-dom'
import { X } from 'lucide-react'
import type { Bolig, Retning } from '../data/boliger'
import { etasje, kr, kvm } from '../lib/format'
import { useApp } from '../state/context'

interface Rad {
  navn: string
  vis: (b: Bolig) => string
  /** Høyere tall = bedre. Utelatt = ingen markering. */
  score?: (b: Bolig) => number
}

const SOLSCORE: Record<Retning, number> = { sør: 3, vest: 2, øst: 1 }

const RADER: Rad[] = [
  { navn: 'Pris', vis: (b) => kr(b.pris), score: (b) => -b.pris },
  { navn: 'Rom', vis: (b) => `${b.rom}`, score: (b) => b.rom },
  { navn: 'Størrelse', vis: (b) => kvm(b.kvm), score: (b) => b.kvm },
  { navn: 'Etasje', vis: (b) => etasje(b.etasje), score: (b) => b.etasje },
  { navn: 'Sol', vis: (b) => `${b.sol} (${b.retning})`, score: (b) => SOLSCORE[b.retning] },
  { navn: 'Utsikt', vis: (b) => b.utsikt ?? 'Nei', score: (b) => (b.utsikt ? 1 : 0) },
  { navn: 'Balkong', vis: (b) => (b.balkong ? kvm(b.balkong) : 'Nei'), score: (b) => b.balkong ?? 0 },
  { navn: 'Fellesutgifter', vis: (b) => `${kr(b.fellesutgifter)}/mnd`, score: (b) => -b.fellesutgifter },
]

/** Valgte boliger side om side. Beste verdi i hver rad markeres i mint. */
export function Sammenligning({ boliger, kompakt = false }: { boliger: Bolig[]; kompakt?: boolean }) {
  const { fjernValgt } = useApp()
  const celle = kompakt ? 'px-2 py-2.5 text-sm' : 'px-3 py-3'

  return (
    <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-2xl border border-line bg-surface text-left">
        <caption className="sr-only">Sammenligning av valgte boliger. Beste verdi i hver rad er markert.</caption>
        <thead>
          <tr>
            <th scope="col" className={`${celle} sticky left-0 z-10 bg-surface`}>
              <span className="sr-only">Egenskap</span>
            </th>
            {boliger.map((b) => (
              <th key={b.id} scope="col" className={`${celle} min-w-32 align-top`}>
                <div className="flex items-start justify-between gap-1">
                  <Link to={`/bolig/${b.id}`} className="text-lg font-extrabold text-primary underline underline-offset-4">
                    {b.id}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Fjern ${b.id} fra sammenligningen`}
                    onClick={() => fjernValgt(b.id)}
                    className="-mt-2 -mr-2 flex size-11 items-center justify-center rounded-full text-muted hover:bg-sand"
                  >
                    <X size={18} aria-hidden />
                  </button>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {RADER.map((rad) => {
            const scores = rad.score ? boliger.map(rad.score) : []
            const best = Math.max(...scores)
            const alleLike = scores.every((s) => s === scores[0])
            return (
              <tr key={rad.navn}>
                <th
                  scope="row"
                  className={`${celle} sticky left-0 z-10 border-t border-line bg-surface font-semibold text-muted`}
                >
                  {rad.navn}
                </th>
                {boliger.map((b, i) => {
                  const erBest = rad.score && !alleLike && scores[i] === best
                  return (
                    <td
                      key={b.id}
                      className={`${celle} border-t border-line font-semibold ${erBest ? 'bg-status-ledig-bg text-status-ledig' : 'text-ink'}`}
                    >
                      {rad.vis(b)}
                      {erBest && <span className="sr-only"> (best)</span>}
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
