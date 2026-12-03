import { useState } from 'react'

const MIN = 3_000_000
const MAKS = 9_000_000
const STEG = 100_000

interface Props {
    min: number | null
    maks: number | null
    onChange: (min: number | null, maks: number | null) => void
}

const fmt = (n: number) => n.toLocaleString('nb-NO')

function Tallfelt({ label, verdi, onCommit }: { label: string; verdi: number; onCommit: (n: number) => void }) {
    const [tekst, setTekst] = useState(fmt(verdi))
    const [forrige, setForrige] = useState(verdi)
    if (verdi !== forrige) {
        setForrige(verdi)
        setTekst(fmt(verdi))
    }

    const commit = () => {
        const n = parseInt(tekst.replace(/\D/g, ''), 10)
        if (Number.isNaN(n)) return setTekst(fmt(verdi))
        onCommit(Math.min(MAKS, Math.max(MIN, n)))
    }

    return (
        <label className="flex flex-1 flex-col gap-1 text-sm font-semibold text-muted">
            {label}
            <span className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2">
        <input
            inputMode="numeric"
            value={tekst}
            onChange={(e) => setTekst(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === 'Enter' && commit()}
            className="w-full min-w-0 bg-transparent text-base text-ink outline-none"
        />
        <span>kr</span>
      </span>
        </label>
    )
}

export function PrisSlider({ min, maks, onChange }: Props) {
    const lo = min ?? MIN
    const hi = maks ?? MAKS

    const sett = (nyLo: number, nyHi: number) =>
        onChange(nyLo <= MIN ? null : nyLo, nyHi >= MAKS ? null : nyHi)

    return (
        <div className="space-y-4">
            <div className="relative h-10">
                <div className="absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded bg-line" />
                <div
                    className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded bg-primary"
                    style={{
                        left: `${((lo - MIN) / (MAKS - MIN)) * 100}%`,
                        right: `${100 - ((hi - MIN) / (MAKS - MIN)) * 100}%`,
                    }}
                />
                <input
                    type="range" min={MIN} max={MAKS} step={STEG} value={lo}
                    aria-label="Minstepris"
                    onChange={(e) => sett(Math.min(+e.target.value, hi - STEG), hi)}
                    className="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
                />
                <input
                    type="range" min={MIN} max={MAKS} step={STEG} value={hi}
                    aria-label="Maksimumspris"
                    onChange={(e) => sett(lo, Math.max(+e.target.value, lo + STEG))}
                    className="range-thumb pointer-events-none absolute inset-0 w-full appearance-none bg-transparent"
                />
            </div>

            <div className="flex gap-3">
                <Tallfelt label="Fra" verdi={lo} onCommit={(n) => sett(Math.min(n, hi - STEG), hi)} />
                <Tallfelt label="Til" verdi={hi} onCommit={(n) => sett(lo, Math.max(n, lo + STEG))} />
            </div>
        </div>
    )
}