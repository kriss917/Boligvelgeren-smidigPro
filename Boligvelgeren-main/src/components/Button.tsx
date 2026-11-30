import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'secondary'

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
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-bold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-40'

const varianter: Record<Variant, string> = {
  primary: 'bg-primary text-surface hover:bg-ink',
  secondary: 'border-2 border-primary bg-transparent text-primary hover:bg-sand',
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
