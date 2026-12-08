import type { ReactNode } from 'react'
import { MapPin, CalendarCheck } from 'lucide-react'
import type { Bolig } from '../data/boliger'
import { match } from '../lib/match'
import { useApp } from '../state/context'
import { BuildingIcon } from './BuildingIcon'
import { Button } from './Button'
import { Tag } from './Chip'
import { VelgKnapp } from './VelgKnapp'
import { StatusDot } from './StatusDot'
import { BYGGEINFO } from '../data/boliger'
import { etasje, kr, kvm, maned } from '../lib/format'
interface Props {
  bolig: Bolig
  /** Vis hvilke kriterier som mangler (brukes under «Nesten») */
  visMangler?: boolean
  /** Erstatter standardknappen «Se bolig» */
  handling?: ReactNode
}

export function BoligKort({ bolig, visMangler = false, handling }: Props) {
  const { kriterier } = useApp()
  const m = match(bolig, kriterier)
  const info = BYGGEINFO[bolig.bygg]

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-eier-lavender-tint bg-white transition hover:border-eier-lavender-light hover:shadow-[0_4px_16px_rgba(0,0,0,.08)]">
      <div className="relative flex h-36 items-center justify-center bg-eier-lavender-tint">
        <BuildingIcon etasje={bolig.etasje} kolonne={bolig.kolonne} className="h-28" />
        {m.totalt > 0 && (
          <span className="absolute left-3 top-3">
            <Tag tone={m.passer ? 'mint' : 'surface'}>
              {m.oppfylt} av {m.totalt}
            </Tag>
          </span>
        )}
        <VelgKnapp id={bolig.id} className="absolute right-3 top-3" />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold">{bolig.id}</h3>
          <StatusDot status={bolig.status} />
        </div>
        <p className="text-sm text-ink-secondary">
          {bolig.rom} rom · {kvm(bolig.kvm)} · {etasje(bolig.etasje)}
        </p>
        <p className="flex items-center gap-1 text-sm text-ink-secondary">
          <MapPin size={14} aria-hidden className="shrink-0" />
          {info.sted}
        </p>
        <p className="flex items-center gap-1 text-sm text-ink-secondary">
          <CalendarCheck size={14} aria-hidden className="shrink-0" />
          Innflytting: {maned(info.innflytting)}
        </p>
        <p className="text-xl font-bold">{kr(bolig.pris)}</p>
        {visMangler && m.mangler.length > 0 && (
          <p className="text-sm text-ink-secondary">Mangler: {m.mangler.map((k) => k.navn.toLowerCase()).join(', ')}</p>
        )}
        <div className="mt-auto pt-3">
          {handling ?? (
            <Button to={`/bolig/${bolig.id}`} variant="liten" full>
              Se bolig
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export function BoligGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
}
