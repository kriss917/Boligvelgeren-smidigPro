import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface ChipProps {
  active?: boolean
  onClick?: () => void
  children: ReactNode
  icon?: ReactNode
  label?: string
}

const chipBase =
  'inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors'

function chipFarge(active: boolean) {
  // Aktiv bruker mørk lilla: 14 px hvit tekst på #7075DD gir bare 4,0:1
  return active
    ? 'bg-eier-purple-dark font-bold text-white'
    : 'border border-eier-lavender-light bg-white text-ink hover:bg-eier-lavender-tint'
}

export function Chip({ active = false, onClick, children, icon, label }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
      className={`${chipBase} ${chipFarge(active)}`}
    >
      {icon}
      {children}
    </button>
  )
}

interface FilterChipProps {
  label: string
  /** Valgt verdi, vises etter label. Gjør chipen aktiv. */
  verdi?: string
  apen: boolean
  onClick: () => void
  icon?: ReactNode
}

/** Chip som åpner et lite valgpanel */
export function FilterChip({ label, verdi, apen, onClick, icon }: FilterChipProps) {
  const aktiv = Boolean(verdi)
  return (
    <button
      type="button"
      aria-expanded={apen}
      onClick={onClick}
      className={`${chipBase} ${chipFarge(aktiv)} ${apen && !aktiv ? 'ring-2 ring-primary' : ''}`}
    >
      {icon}
      {label}
      {verdi && <span className="font-normal">: {verdi}</span>}
      <ChevronDown size={16} aria-hidden className={`transition-transform ${apen ? 'rotate-180' : ''}`} />
    </button>
  )
}

type TagTone = 'mint' | 'sand' | 'sky' | 'surface'

const tagTone: Record<TagTone, string> = {
  mint: 'bg-mint text-primary',
  sand: 'bg-sand text-ink',
  sky: 'bg-sky text-ink',
  surface: 'bg-surface text-ink',
}

/** Liten, ikke-klikkbar merkelapp, f.eks. «2 av 3» */
export function Tag({ tone = 'mint', children, icon }: { tone?: TagTone; children: ReactNode; icon?: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${tagTone[tone]}`}>
      {icon}
      {children}
    </span>
  )
}
