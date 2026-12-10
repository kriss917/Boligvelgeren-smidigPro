import type { ReactNode } from 'react'

export function PageTitle({ children, undertekst }: { children: ReactNode; undertekst?: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl leading-tight font-extrabold sm:text-4xl">{children}</h1>
      {undertekst && <p className="mt-1 text-lg text-muted">{undertekst}</p>}
    </div>
  )
}
