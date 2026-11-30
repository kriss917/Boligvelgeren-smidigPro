import type { Status } from '../data/boliger'

export function StatusDot({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted">
      <span className={`size-2.5 rounded-full ${status === 'ledig' ? 'bg-accent' : 'bg-sold'}`} aria-hidden />
      {status === 'ledig' ? 'Ledig' : 'Solgt'}
    </span>
  )
}
