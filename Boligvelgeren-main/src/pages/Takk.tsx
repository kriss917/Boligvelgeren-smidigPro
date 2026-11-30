import { Navigate } from 'react-router-dom'
import { Check, Phone } from 'lucide-react'
import { Button } from '../components/Button'
import { liste } from '../lib/format'
import { useApp } from '../state/context'

export function Takk() {
  const { innsending } = useApp()
  if (!innsending) return <Navigate to="/" replace />

  const fornavn = innsending.navn.split(/\s+/)[0]

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center pt-6 text-center">
      <span className="flex size-28 items-center justify-center rounded-full bg-mint">
        <Check size={60} strokeWidth={3} className="text-primary" aria-hidden />
      </span>
      <h1 className="mt-6 text-4xl font-extrabold">Takk, {fornavn}!</h1>
      <p className="mt-2 text-lg text-muted">
        Interessen din for {liste(innsending.ids)} er sendt.
      </p>

      <div className="mt-8 flex w-full items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-left">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-surface">
          <Phone size={22} aria-hidden />
        </span>
        <p className="text-lg">
          <strong>Megler ringer deg</strong> innen to dager
        </p>
      </div>

      <Button to="/" variant="secondary" full className="mt-10">
        Tilbake til boliger
      </Button>
    </div>
  )
}
