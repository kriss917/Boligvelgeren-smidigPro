import type { CSSProperties } from 'react'
import type { Rom } from '../data/boliger'
import { kvm, meter } from '../lib/format'

/**
 * Enkel pseudo-3D-visning av et rom: gulv, to vegger, vindu og noen møbelklosser.
 * Gulvet er en vanlig div som vippes bakover (rotateX) og vris (rotateZ);
 * vegger og møbler er barn som «reises opp» fra gulvplanet.
 * Målet er å gi en følelse av størrelse, ikke en ekte 3D-modell.
 */

const VEGGHOYDE = 2.4 // meter

interface Kloss {
  navn: string
  x: number
  y: number
  b: number // bredde (m)
  d: number // dybde (m)
  h: number // høyde (m)
}

function moblerFor(rom: Rom): Kloss[] {
  const { bredde: W, dybde: D } = rom
  const n = rom.navn
  if (n.startsWith('Stue og kjøkken'))
    return [
      { navn: 'Kjøkkenbenk', x: 0, y: 0, b: Math.min(W - 0.2, 2.6), d: 0.6, h: 0.9 },
      { navn: 'Sofa', x: 0.2, y: D - 1.1, b: 2.0, d: 0.9, h: 0.75 },
    ]
  if (n.startsWith('Stue'))
    return [
      { navn: 'TV-benk', x: 0.6, y: 0, b: 1.6, d: 0.4, h: 0.5 },
      { navn: 'Bord', x: 0.9, y: D / 2 - 0.3, b: 1.1, d: 0.6, h: 0.45 },
      { navn: 'Sofa', x: 0.4, y: D - 1.1, b: 2.3, d: 0.9, h: 0.75 },
    ]
  if (n.startsWith('Kjøkken'))
    return [
      { navn: 'Kjøkkenbenk', x: 0, y: 0, b: Math.min(W - 0.1, 3.2), d: 0.6, h: 0.9 },
      { navn: 'Spisebord', x: W / 2 - 0.6, y: D - 1.4, b: 1.2, d: 0.8, h: 0.75 },
    ]
  if (n.startsWith('Soverom'))
    return [
      { navn: 'Seng', x: 0.3, y: 0, b: W > 3 ? 1.6 : 1.2, d: 2.0, h: 0.5 },
      { navn: 'Skap', x: W - 1.0, y: 0, b: 1.0, d: 0.6, h: 2.0 },
    ]
  if (n.startsWith('Bad'))
    return [
      { navn: 'Servant', x: 0.1, y: 0, b: 0.6, d: 0.45, h: 0.85 },
      { navn: 'Dusj', x: W - 0.95, y: 0, b: 0.9, d: 0.9, h: 0.05 },
      { navn: 'Toalett', x: 0.15, y: D - 0.75, b: 0.4, d: 0.65, h: 0.45 },
    ]
  // Balkong
  return [
    { navn: 'Bord', x: W / 2 - 0.35, y: D / 2 - 0.35, b: 0.7, d: 0.7, h: 0.7 },
    { navn: 'Stol', x: W / 2 - 1.0, y: D / 2 - 0.22, b: 0.45, d: 0.45, h: 0.45 },
    { navn: 'Stol', x: W / 2 + 0.55, y: D / 2 - 0.22, b: 0.45, d: 0.45, h: 0.45 },
  ]
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

const flate: CSSProperties = { position: 'absolute', backfaceVisibility: 'visible' }

function Mobel({ k, s, rom }: { k: Kloss; s: number; rom: Rom }) {
  const b = Math.min(k.b, rom.bredde - 0.1)
  const d = Math.min(k.d, rom.dybde - 0.1)
  const x = clamp(k.x, 0, rom.bredde - b)
  const y = clamp(k.y, 0, rom.dybde - d)
  const [B, D, H] = [b * s, d * s, k.h * s]
  const side = 'var(--color-muted)'
  const sideLys = 'color-mix(in srgb, var(--color-muted) 80%, var(--color-surface))'
  return (
    <div
      title={k.navn}
      style={{ ...flate, left: x * s, top: y * s, width: B, height: D, transformStyle: 'preserve-3d' }}
    >
      {/* bakside, forside, venstre, høyre, topp */}
      <div style={{ ...flate, left: 0, bottom: '100%', width: B, height: H, background: side, transformOrigin: 'bottom', transform: 'rotateX(-90deg)' }} />
      <div style={{ ...flate, left: 0, top: '100%', width: B, height: H, background: sideLys, transformOrigin: 'top', transform: 'rotateX(90deg)' }} />
      <div style={{ ...flate, right: '100%', top: 0, width: H, height: D, background: side, transformOrigin: 'right', transform: 'rotateY(90deg)' }} />
      <div style={{ ...flate, left: '100%', top: 0, width: H, height: D, background: side, transformOrigin: 'left', transform: 'rotateY(-90deg)' }} />
      <div
        style={{
          ...flate,
          inset: 0,
          background: 'var(--color-line)',
          border: '1px solid var(--color-muted)',
          transform: `translateZ(${H}px)`,
        }}
      />
    </div>
  )
}

export function RoomView({ rom }: { rom: Rom }) {
  const balkong = rom.navn === 'Balkong'
  // Skaler slik at rommet får plass innenfor ca. 230 × 190 px
  const s = Math.min(230 / rom.bredde, 190 / rom.dybde, 60)
  const W = rom.bredde * s
  const D = rom.dybde * s
  const H = (balkong ? 1.0 : VEGGHOYDE) * s
  const bakvegg = VEGGHOYDE * s

  const vindu = rom.navn.startsWith('Bad')
    ? { b: 0.6, h: 0.5, x: W / 2 - 0.3 * s, y: 0.6 * s }
    : { b: Math.min(1.6, rom.bredde * 0.45), h: 1.3, x: 0, y: 0.5 * s }
  const vinduB = vindu.b * s
  const vinduX = rom.navn.startsWith('Bad') ? vindu.x : W - vinduB - 0.4 * s

  return (
    <figure className="overflow-hidden rounded-2xl bg-sky">
      <div
        className="relative flex h-80 items-center justify-center"
        style={{ perspective: '1100px', perspectiveOrigin: '50% 10%' }}
        role="img"
        aria-label={`${rom.navn}, ${meter(rom.bredde)} bred og ${meter(rom.dybde)} dyp`}
      >
        <div
          style={{
            position: 'relative',
            width: W,
            height: D,
            marginTop: 40,
            transformStyle: 'preserve-3d',
            transform: 'rotateX(58deg) rotateZ(-38deg)',
            background: 'var(--color-sand)',
            backgroundImage:
              'linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)',
            backgroundSize: `${s}px ${s}px`,
            outline: '2px solid var(--color-muted)',
          }}
        >
          {/* Bakvegg (fasade på balkong) */}
          <div
            style={{
              ...flate,
              left: 0,
              bottom: '100%',
              width: W,
              height: bakvegg,
              background: 'var(--color-surface)',
              border: '2px solid var(--color-line)',
              transformOrigin: 'bottom',
              transform: 'rotateX(-90deg)',
            }}
          >
            {balkong ? (
              <div
                style={{ ...flate, left: W / 2 - 0.45 * s, bottom: 0, width: 0.9 * s, height: 2.1 * s }}
                className="border-2 border-primary bg-sky"
              />
            ) : (
              <div
                style={{ ...flate, left: vinduX, bottom: bakvegg - vindu.y - vindu.h * s, width: vinduB, height: vindu.h * s }}
                className="border-4 border-primary bg-sky"
              />
            )}
          </div>

          {/* Venstre vegg (rekkverk på balkong) */}
          <div
            style={{
              ...flate,
              right: '100%',
              top: 0,
              width: H,
              height: D,
              background: balkong ? 'color-mix(in srgb, var(--color-sky) 60%, transparent)' : 'var(--color-bg)',
              border: `2px solid ${balkong ? 'var(--color-primary)' : 'var(--color-line)'}`,
              transformOrigin: 'right',
              transform: 'rotateY(90deg)',
            }}
          />

          {moblerFor(rom).map((k, i) => (
            <Mobel key={i} k={k} s={s} rom={rom} />
          ))}

          {/* Mål langs forkant og høyre kant */}
          <span
            className="absolute left-0 w-full text-center text-sm font-extrabold whitespace-nowrap text-ink"
            style={{ top: '100%', paddingTop: 6 }}
          >
            ← {meter(rom.bredde)} →
          </span>
          <span
            className="absolute text-sm font-extrabold whitespace-nowrap text-ink"
            style={{ left: '100%', top: '50%', transform: 'translate(-50%, -50%) rotate(-90deg) translateY(22px)' }}
          >
            ← {meter(rom.dybde)} →
          </span>
        </div>
      </div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line bg-surface px-4 py-3">
        <span className="text-lg font-extrabold">{rom.navn}</span>
        <span className="font-semibold text-muted">
          {kvm(rom.kvm)} · {meter(rom.bredde)} × {meter(rom.dybde)}
        </span>
      </figcaption>
    </figure>
  )
}
