import type { Bolig } from '../data/boliger'
import type { Filter } from '../state/context'

/** Legger til verdien hvis den ikke finnes, ellers fjerner den */
export function toggle<T>(liste: T[], verdi: T): T[] {
  return liste.includes(verdi) ? liste.filter((x) => x !== verdi) : [...liste, verdi]
}

/** true hvis boligen oppfyller alle filtrene som er satt */
export function passerFilter(b: Bolig, f: Filter): boolean {
  return (
      (f.rom.length === 0 || f.rom.includes(Math.min(b.rom, 4))) &&
      (f.prisMin === null || b.pris >= f.prisMin) &&
      (f.prisMaks === null || b.pris <= f.prisMaks) &&
      (f.bygg.length === 0 || f.bygg.includes(b.bygg)) &&
      (f.retning.length === 0 || f.retning.includes(b.retning)) &&
      (f.etasjeMin === null || b.etasje >= f.etasjeMin) &&
      (f.kvmMin === null || b.kvm >= f.kvmMin) &&
      (!f.balkong || b.balkong !== null) &&
      (!f.utsikt || b.utsikt !== null)
  )
}

/** Hvor mange av filtrene i «Flere filtre»-panelet som er i bruk */
export function antallFlereFiltre(f: Filter): number {
  return (
      f.bygg.length +
      f.retning.length +
      (f.etasjeMin !== null ? 1 : 0) +
      (f.kvmMin !== null ? 1 : 0) +
      (f.balkong ? 1 : 0) +
      (f.utsikt ? 1 : 0)
  )
}