// Mockdata for prototypen. Ingen backend: alt ligger her.

export type Bygg = "A" | "B" | "C";
export type Retning = "vest" | "øst" | "sør";
export type Status = "ledig" | "reservert" | "solgt";

export interface Rom {
  navn: string;
  kvm: number;
  /** meter */
  bredde: number;
  /** meter */
  dybde: number;
}

export interface Bolig {
  id: string;
  bygg: Bygg;
  etasje: number;
  /** Plass i fasaden, 1 = venstre når man ser fasaden fra vest */
  kolonne: number;
  rom: number;
  kvm: number;
  pris: number;
  /** kr per måned */
  fellesutgifter: number;
  retning: Retning;
  sol: string;
  /** Kort beskrivelse, eller null hvis ingen spesiell utsikt */
  utsikt: string | null;
  /** Balkongens størrelse i m², eller null hvis ingen balkong */
  balkong: number | null;
  status: Status;
  romliste: Rom[];
}

export interface Byggeinfo {
  /** Sted/adresse for prosjektet */
  sted: string;
  /** Estimert innflytting, ISO-måned, f.eks. '2028-06' */
  innflytting: string;
}

export const BYGG: Bygg[] = ["A", "B", "C"];
export const ETASJER = [4, 3, 2, 1];
export const KOLONNER = [1, 2];
export const PROSJEKT_STED = "Bjørvika, Oslo";

/** Leilighetsnummer per bygg: A har 01–02, B har 04–05, C har 07–08 */
const NR_START: Record<Bygg, number> = { A: 1, B: 4, C: 7 };

const SOL: Record<Retning, string> = {
  vest: "Kveldssol",
  øst: "Morgensol",
  sør: "Sol hele dagen",
};

export const BYGGEINFO: Record<Bygg, Byggeinfo> = {
  A: { sted: PROSJEKT_STED, innflytting: "2027-09" },
  B: { sted: PROSJEKT_STED, innflytting: "2028-03" },
  C: { sted: PROSJEKT_STED, innflytting: "2028-09" },
};

// [bygg, etasje, kolonne, rom, kvm, pris, retning, utsikt, balkong m², status]
type Rad = [
  Bygg,
  number,
  number,
  number,
  number,
  number,
  Retning,
  string | null,
  number | null,
  Status,
];

const RADER: Rad[] = [
  ["A", 1, 1, 2, 52, 3_890_000, "øst", null, null, "ledig"],
  ["A", 1, 2, 3, 71, 4_950_000, "vest", null, 6, "solgt"],
  ["A", 2, 1, 1, 38, 3_290_000, "øst", null, 4, "reservert"],
  ["A", 2, 2, 2, 56, 4_290_000, "vest", null, 6, "ledig"],
  ["A", 3, 1, 3, 76, 5_650_000, "sør", "Utsikt over parken", 8, "ledig"],
  ["A", 3, 2, 2, 58, 4_690_000, "vest", "Utsikt over parken", 6, "solgt"],
  ["A", 4, 1, 4, 102, 8_290_000, "sør", "Utsikt over fjorden", 12, "reservert"],
  ["A", 4, 2, 3, 74, 5_890_000, "vest", "Utsikt over fjorden", 9, "ledig"],

  ["B", 1, 1, 1, 35, 3_200_000, "øst", null, null, "ledig"],
  ["B", 1, 2, 2, 54, 4_090_000, "sør", null, 5, "ledig"],
  ["B", 2, 1, 4, 92, 6_490_000, "øst", null, 10, "solgt"],
  ["B", 2, 2, 3, 70, 5_490_000, "vest", null, 7, "ledig"],
  ["B", 3, 1, 2, 61, 4_790_000, "øst", "Utsikt over byen", 6, "ledig"],
  ["B", 3, 2, 3, 78, 6_190_000, "sør", "Utsikt over byen", 8, "reservert"],
  ["B", 4, 1, 3, 80, 6_890_000, "vest", "Utsikt over fjorden", 9, "solgt"],
  ["B", 4, 2, 4, 110, 8_500_000, "sør", "Utsikt over fjorden", 14, "ledig"],

  ["C", 1, 1, 2, 48, 3_690_000, "vest", null, null, "ledig"],
  ["C", 1, 2, 3, 68, 4_890_000, "øst", null, 6, "reservert"],
  ["C", 2, 1, 1, 40, 3_450_000, "sør", null, 4, "solgt"],
  ["C", 2, 2, 4, 88, 6_290_000, "vest", null, 9, "ledig"],
  ["C", 3, 1, 3, 72, 5_590_000, "sør", "Utsikt over parken", 7, "ledig"],
  ["C", 3, 2, 2, 57, 4_490_000, "øst", "Utsikt over parken", null, "ledig"],
  ["C", 4, 1, 2, 60, 5_190_000, "vest", "Utsikt over fjorden", 6, "ledig"],
  ["C", 4, 2, 3, 84, 7_390_000, "øst", "Utsikt over fjorden", 9, "solgt"],
];

/** Andel av boligens areal per rom, og forholdet bredde/dybde */
const ROMFORDELING: Record<number, [string, number][]> = {
  1: [
    ["Stue og kjøkken", 0.62],
    ["Bad", 0.14],
  ],
  2: [
    ["Stue", 0.34],
    ["Kjøkken", 0.15],
    ["Soverom", 0.22],
    ["Bad", 0.1],
  ],
  3: [
    ["Stue", 0.3],
    ["Kjøkken", 0.13],
    ["Soverom 1", 0.17],
    ["Soverom 2", 0.13],
    ["Bad", 0.08],
  ],
  4: [
    ["Stue", 0.28],
    ["Kjøkken", 0.11],
    ["Soverom 1", 0.15],
    ["Soverom 2", 0.11],
    ["Soverom 3", 0.1],
    ["Bad", 0.07],
  ],
};

function forhold(navn: string): number {
  if (navn.startsWith("Stue")) return 1.35;
  if (navn.startsWith("Kjøkken")) return 1.25;
  if (navn.startsWith("Soverom")) return 0.95;
  if (navn.startsWith("Bad")) return 0.8;
  return 2.4; // balkong: lang og smal
}

const r1 = (n: number) => Math.round(n * 10) / 10;

function lagRom(navn: string, kvm: number): Rom {
  const bredde = r1(Math.sqrt(kvm * forhold(navn)));
  const dybde = r1(kvm / bredde);
  return { navn, kvm: Math.round(kvm), bredde, dybde };
}

function lagRomliste(rom: number, kvm: number, balkong: number | null): Rom[] {
  const liste = ROMFORDELING[rom].map(([navn, andel]) =>
    lagRom(navn, kvm * andel),
  );
  if (balkong) liste.push(lagRom("Balkong", balkong));
  return liste;
}

export const boliger: Bolig[] = RADER.map(
  ([
    bygg,
    etasje,
    kolonne,
    rom,
    kvm,
    pris,
    retning,
    utsikt,
    balkong,
    status,
  ]) => {
    const nr = String(NR_START[bygg] + kolonne - 1).padStart(2, "0");
    return {
      id: `${bygg}-${etasje}${nr}`,
      bygg,
      etasje,
      kolonne,
      rom,
      kvm,
      pris,
      fellesutgifter: Math.round((kvm * 36 + 900) / 10) * 10,
      retning,
      sol: SOL[retning],
      utsikt,
      balkong,
      status,
      romliste: lagRomliste(rom, kvm, balkong),
    };
  },
);

export const ledigeBoliger = boliger.filter((b) => b.status === "ledig");

export function finnBolig(id: string | undefined): Bolig | undefined {
  return boliger.find((b) => b.id === id);
}

// ---------- Kriterier (steg 2) ----------

export type KriteriumId = "sol" | "utsikt" | "balkong" | "hoy" | "pris" | "rom";

export interface Kriterium {
  id: KriteriumId;
  navn: string;
  beskrivelse: string;
  oppfylt: (b: Bolig) => boolean;
}

export const KRITERIER: Kriterium[] = [
  {
    id: "sol",
    navn: "Sol",
    beskrivelse: "Vender mot vest eller sør",
    oppfylt: (b) => b.retning === "vest" || b.retning === "sør",
  },
  {
    id: "utsikt",
    navn: "Utsikt",
    beskrivelse: "Utsikt over by, park eller fjord",
    oppfylt: (b) => b.utsikt !== null,
  },
  {
    id: "balkong",
    navn: "Balkong",
    beskrivelse: "Egen balkong",
    oppfylt: (b) => b.balkong !== null,
  },
  {
    id: "hoy",
    navn: "Høy etasje",
    beskrivelse: "3. etasje og opp",
    oppfylt: (b) => b.etasje >= 3,
  },
  {
    id: "pris",
    navn: "Under 6 mill",
    beskrivelse: "Pris under 6 000 000 kr",
    oppfylt: (b) => b.pris < 6_000_000,
  },
  {
    id: "rom",
    navn: "Minst 3 rom",
    beskrivelse: "Plass til familie eller hjemmekontor",
    oppfylt: (b) => b.rom >= 3,
  },
];

export function finnKriterium(id: KriteriumId): Kriterium {
  return KRITERIER.find((k) => k.id === id)!;
}
