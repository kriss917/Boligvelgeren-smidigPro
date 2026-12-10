const tall = new Intl.NumberFormat('nb-NO')

/** «5 890 000 kr» */
export const kr = (n: number) => `${tall.format(n)} kr`

/** «74 m²» */
export const kvm = (n: number) => `${tall.format(n)} m²`

/** «4,2 m» */
export const meter = (n: number) => `${n.toLocaleString('nb-NO', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`

/** «4. etasje» */
export const etasje = (n: number) => `${n}. etasje`

/** «A-402 og B-205», «A, B og C» */
export function liste(deler: string[]): string {
  if (deler.length <= 1) return deler.join('')
  return `${deler.slice(0, -1).join(', ')} og ${deler[deler.length - 1]}`
}

export const romTekst = (rom: number) => `${rom} rom`

export function maned(iso: string): string {
  const [y, m] = iso.split('-').map(Number)
  const navn = new Date(y, m - 1, 1).toLocaleDateString('nb-NO', { month: 'long' })
  return `${navn} ${y}`
}