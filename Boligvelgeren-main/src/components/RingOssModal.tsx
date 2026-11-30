import { useEffect } from 'react'
import { Phone } from 'lucide-react'
import { Button } from './Button'

export function RingOssModal({ onLukk }: { onLukk: () => void }) {
  useEffect(() => {
    const tast = (e: KeyboardEvent) => e.key === 'Escape' && onLukk()
    window.addEventListener('keydown', tast)
    return () => window.removeEventListener('keydown', tast)
  }, [onLukk])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Lukk"
        className="animate-fade-in absolute inset-0 bg-ink/40"
        onClick={onLukk}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ring-oss-tittel"
        className="animate-slide-up relative w-full max-w-sm rounded-2xl bg-surface p-6 text-center"
      >
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary text-surface">
          <Phone size={26} aria-hidden />
        </span>
        <h2 id="ring-oss-tittel" className="mt-4 text-2xl font-extrabold">
          Ring oss
        </h2>
        <p className="mt-2 text-muted">Her ville du blitt satt over til megler.</p>
        <Button className="mt-6" full onClick={onLukk} autoFocus>
          Lukk
        </Button>
      </div>
    </div>
  )
}
