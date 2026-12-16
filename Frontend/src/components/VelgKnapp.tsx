import { Square, SquareCheck } from 'lucide-react'
import { useApp } from '../state/context'

export function VelgKnapp({ id, className = '' }: { id: string; className?: string }) {
  const { erValgt, toggleValgt, visToast, valgte } = useApp()
  const valgt = erValgt(id)
  const Ikon = valgt ? SquareCheck : Square

  return (
    <button
      type="button"
      aria-pressed={valgt}
      aria-label={valgt ? `Fjern ${id} fra valgte` : `Velg ${id}`}
      onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        toggleValgt(id)
        visToast(valgt ? `${id} er fjernet` : `${id} er valgt (${valgte.length + 1} valgt)`)
      }}
      className={`flex size-11 items-center justify-center rounded-xl bg-surface transition-colors hover:bg-sand ${
        valgt ? 'text-primary' : 'text-muted'
      } ${className}`}
    >
      <Ikon size={24} aria-hidden strokeWidth={2.2} />
    </button>
  )
}
