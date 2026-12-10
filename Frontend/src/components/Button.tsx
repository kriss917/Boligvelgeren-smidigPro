import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary' | 'liten' | 'cta'

interface Felles {
  variant?: Variant
  /** Full bredde også på større skjermer (alltid full bredde på mobil) */
  full?: boolean
  icon?: ReactNode
  className?: string
  children: ReactNode
}

type Props =
  | (Felles & { to: string; onClick?: () => void })
  | (Felles & { to?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>)

const base =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-40'

const varianter: Record<Variant, string> = {
  // Hvit tekst på #7075DD er bare AA for stor tekst, derfor text-xl og fet
  primary: 'rounded-lg bg-eier-purple-dark px-6 py-3 text-lg font-bold text-white hover:bg-eier-purple-dark/90',
  secondary: 'rounded-full bg-eier-lavender-tint px-6 py-3 text-base text-ink hover:bg-eier-lavender-light',
  liten: 'rounded-full bg-eier-purple-dark px-5 py-2.5 font-semibold text-white',
  cta: 'rounded-lg bg-eier-red px-5 py-4 text-lg font-bold text-white hover:bg-eier-red/90',
}

function buttonClasses(variant: Variant = 'primary', full = false, extra = '') {
  return [base, varianter[variant], full ? '' : 'sm:w-auto', extra].join(' ')
}

export function Button(props: Props) {
  const { variant = 'primary', full = false, icon, className = '', children } = props
  const cls = buttonClasses(variant, full, className)

  if (props.to !== undefined) {
    return (
      <Link to={props.to} onClick={props.onClick} className={cls}>
        {icon}
        {children}
      </Link>
    )
  }

  const rest: Omit<typeof props, keyof Felles | 'to'> & { to?: undefined } = { ...props }
  for (const k of ['variant', 'full', 'icon', 'className', 'children', 'to'] as const) delete (rest as Record<string, unknown>)[k]
  return (
    <button type="button" {...rest} className={cls}>
      {icon}
      {children}
    </button>
  )
}
