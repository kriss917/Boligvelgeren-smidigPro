import { Phone } from 'lucide-react'
import { useApp } from '../state/context'
import { Button } from './Button'

/** «Ring oss»-blokk nederst på skjermene */
export function RingOss() {
  const { apneRingOss } = useApp()
  return (
    <section className="mt-12 flex flex-col items-center gap-3 rounded-2xl bg-sand p-6 text-center">
      <p className="text-lg font-bold">Lurer du på noe?</p>
      <p className="text-muted">Megleren svarer gjerne på spørsmål.</p>
      <Button variant="secondary" icon={<Phone size={20} aria-hidden />} onClick={apneRingOss}>
        Ring oss
      </Button>
    </section>
  )
}
