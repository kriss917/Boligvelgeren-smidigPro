import { Heart } from 'lucide-react'
import { useApp } from '../state/context'

export function HjerteKnapp({ id, className = '' }: { id: string; className?: string }) {
  const { erValgt, toggleValgt, visToast, valgte } = useApp()
  const valgt = erValgt(id)
  return (
    <button
      type="button"
      aria-pressed={valgt}
      aria-label={valgt ? `Fjern ${id} fra valgte` : `Velg ${id}`}
      onClick={() => {
        toggleValgt(id)
        visToast(valgt ? `${id} er fjernet` : `${id} er valgt (${valgte.length + 1} valgt)`)
      }}
      className={`flex size-11 items-center justify-center rounded-full bg-surface text-primary transition-colors hover:bg-sand ${className}`}
    >
      <Heart size={22} aria-hidden fill={valgt ? 'currentColor' : 'none'} strokeWidth={2.2} />
    </button>
  )
}
