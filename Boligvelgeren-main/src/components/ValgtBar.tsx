import { useApp } from '../state/context'
import { Button } from './Button'

/** Sticky bunnknapp «Sammenlign N boliger». Vises når 2 eller flere er valgt. */
export function ValgtBar() {
  const { valgte } = useApp()
  if (valgte.length < 2) return null
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur">
      <div className="mx-auto max-w-5xl">
        <Button to="/sammenlign" full>
          Sammenlign {valgte.length} boliger
        </Button>
      </div>
    </div>
  )
}
