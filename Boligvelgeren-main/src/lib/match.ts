import { finnKriterium, type Bolig, type Kriterium, type KriteriumId } from '../data/boliger'

export interface Match {
  oppfylt: number
  totalt: number
  passer: boolean
  /** Oppfyller alle unntatt ett (bare meningsfullt med minst to kriterier) */
  nesten: boolean
  mangler: Kriterium[]
}

export function match(bolig: Bolig, valgte: KriteriumId[]): Match {
  const kriterier = valgte.map(finnKriterium)
  const mangler = kriterier.filter((k) => !k.oppfylt(bolig))
  const oppfylt = kriterier.length - mangler.length
  return {
    oppfylt,
    totalt: kriterier.length,
    passer: mangler.length === 0,
    nesten: kriterier.length >= 2 && mangler.length === 1,
    mangler,
  }
}
