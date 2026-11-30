interface Props {
  /** Marker en leilighet i bygget */
  etasje?: number
  kolonne?: number
  className?: string
}

/** Enkel SVG av et bygg med 4 etasjer og 2 leiligheter per etasje */
export function BuildingIcon({ etasje, kolonne, className = '' }: Props) {
  const rader = [4, 3, 2, 1]
  return (
    <svg viewBox="0 0 80 96" className={className} aria-hidden focusable="false">
      <rect x="10" y="10" width="60" height="6" rx="2" fill="var(--color-primary)" />
      <rect x="14" y="16" width="52" height="72" fill="var(--color-surface)" stroke="var(--color-primary)" strokeWidth="2" />
      {rader.map((e, rad) =>
        [1, 2].map((k) => {
          const markert = e === etasje && k === kolonne
          return (
            <rect
              key={`${e}-${k}`}
              x={k === 1 ? 21 : 43}
              y={22 + rad * 16}
              width="16"
              height="10"
              rx="1.5"
              fill={markert ? 'var(--color-primary)' : 'var(--color-sky)'}
              stroke="var(--color-primary)"
              strokeWidth={markert ? 0 : 1.2}
            />
          )
        }),
      )}
      <line x1="4" y1="88" x2="76" y2="88" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
