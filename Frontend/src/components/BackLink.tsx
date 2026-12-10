import { Link, useNavigate } from 'react-router-dom'

const cls =
  'inline-flex min-h-11 items-center gap-1 text-base font-semibold text-primary underline underline-offset-4 hover:text-ink'

/** «‹ Tilbake». Uten `to` går den ett steg tilbake i historikken. */
export function BackLink({ to, children = 'Tilbake' }: { to?: string; children?: string }) {
  const navigate = useNavigate()
  if (to) {
    return (
      <Link to={to} className={cls}>
        <span aria-hidden>‹</span> {children}
      </Link>
    )
  }
  return (
    <button
      type="button"
      className={cls}
      onClick={() => {
        const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
        if (idx > 0) navigate(-1)
        else navigate('/')
      }}
    >
      <span aria-hidden>‹</span> {children}
    </button>
  )
}
