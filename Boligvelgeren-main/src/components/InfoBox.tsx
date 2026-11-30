import type { ReactNode } from 'react'
import { Check } from 'lucide-react'

export function InfoBox({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-mint p-4 text-ink">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-surface">
        <Check size={15} strokeWidth={3} aria-hidden />
      </span>
      <div className="leading-snug">{children}</div>
    </div>
  )
}
