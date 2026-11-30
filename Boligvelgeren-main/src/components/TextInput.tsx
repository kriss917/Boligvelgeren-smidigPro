import { useId, type InputHTMLAttributes } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string
  feil?: string
}

export function TextInput({ label, feil, className = '', ...rest }: Props) {
  const id = useId()
  const feilId = `${id}-feil`
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={feil ? true : undefined}
        aria-describedby={feil ? feilId : undefined}
        className={`min-h-12 w-full rounded-2xl border-2 bg-surface px-4 text-base text-ink placeholder:text-muted focus:outline-none focus-visible:outline-none ${
          feil ? 'border-danger' : 'border-line focus:border-primary'
        }`}
        {...rest}
      />
      {feil && (
        <p id={feilId} className="text-sm font-semibold text-danger">
          {feil}
        </p>
      )}
    </div>
  )
}
