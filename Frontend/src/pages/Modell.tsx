import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Box, Check, LayoutGrid, RotateCw, Sun, X } from "lucide-react";
import {
  BYGG,
  ETASJER,
  boliger,
  finnBolig,
  ledigeBoliger,
  type Bolig,
  type Bygg,
} from "../data/boliger";
import { BackLink } from "../components/BackLink";
import { Button } from "../components/Button";
import { Chip, Tag } from "../components/Chip";
import { PageTitle } from "../components/PageTitle";
import { StatusDot } from "../components/StatusDot";
import { ValgtBar } from "../components/ValgtBar";
import { etasje, kr, kvm } from "../lib/format";
import { match } from "../lib/match";
import { useApp } from "../state/context";
import type { Visningsstatus } from "../components/Modell3D";

const Modell3D = lazy(() => import("../components/Modell3D"));

type Side = "vest" | "øst";
type Visning = "3d" | "liste";

export function Modell() {
  const { kriterier, erValgt } = useApp();
  const [bygg, setBygg] = useState<Bygg | null>(null); // null = oversikt i 3D
  const [side, setSide] = useState<Side>("vest");
  const [aktivId, setAktivId] = useState<string | null>(null);
  const [visning, setVisning] = useState<Visning>(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "liste"
      : "3d",
  );
  const aktiv = finnBolig(aktivId ?? undefined);
  const listeBygg: Bygg = bygg ?? "A";

  const passer = useCallback(
    (b: Bolig) => b.status === "ledig" && match(b, kriterier).passer,
    [kriterier],
  );
  const antallPasser = ledigeBoliger.filter(passer).length;
  const passerIBygg = useCallback(
    (b: Bygg) => ledigeBoliger.filter((x) => x.bygg === b && passer(x)).length,
    [passer],
  );
  const kolonner = side === "vest" ? [1, 2] : [2, 1];

  const statusFor = useCallback(
    (id: string): Visningsstatus => {
      const b = finnBolig(id);
      if (!b) return "passerIkke";
      if (b.status === "solgt") return "solgt";
      if (b.status === "reservert") return "reservert";
      if (erValgt(id)) return "valgt";
      return passer(b) ? "passer" : "passerIkke";
    },
    [erValgt, passer],
  );

  const velgBygg = (b: Bygg | null) => {
    setBygg(b);
    setAktivId(null);
  };

  useEffect(() => {
    if (!aktivId) return;
    const tast = (e: KeyboardEvent) => e.key === "Escape" && setAktivId(null);
    window.addEventListener("keydown", tast);
    return () => window.removeEventListener("keydown", tast);
  }, [aktivId]);

  return (
    <>
      <BackLink />
      <PageTitle
        undertekst={`${antallPasser} av ${ledigeBoliger.length} passer`}
      >
        Modellen
      </PageTitle>
      {kriterier.length === 0 && (
        <p className="-mt-4 mb-6 text-muted">
          Du har ikke valgt kriterier, så alle ledige boliger vises som
          «passer».{" "}
          <Link
            to="/viktig"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Velg hva som er viktig
          </Link>
        </p>
      )}

      <div className="md:grid md:grid-cols-[1fr_320px] md:items-start md:gap-6">
        <div>
          <div
            role="tablist"
            aria-label="Velg bygg"
            className="mb-3 flex gap-2"
          >
            {BYGG.map((b) => {
              const valgt = visning === "3d" ? bygg === b : listeBygg === b;
              return (
                <button
                  key={b}
                  role="tab"
                  type="button"
                  aria-selected={valgt}
                  onClick={() =>
                    velgBygg(visning === "3d" && bygg === b ? null : b)
                  }
                  className={`flex min-h-12 flex-1 flex-col items-center justify-center rounded-2xl px-3 py-1 font-bold transition-colors ${
                    valgt
                      ? "bg-primary text-surface"
                      : "bg-sand text-ink hover:bg-line"
                  }`}
                >
                  Bygg {b}
                  <span className="text-xs font-semibold opacity-80">
                    {passerIBygg(b)} passer
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="mb-4 flex gap-2"
            role="group"
            aria-label="Velg visning"
          >
            <Chip
              onClick={() => setVisning("3d")}
              icon={<Box size={16} aria-hidden />}
            >
              {visning === "3d" ? "✓ 3D" : "3D"}
            </Chip>
            <Chip
              onClick={() => setVisning("liste")}
              icon={<LayoutGrid size={16} aria-hidden />}
            >
              {visning === "liste" ? "✓ Fasade" : "Fasade"}
            </Chip>
          </div>

          {visning === "3d" ? (
            <Suspense
              fallback={
                <div className="h-[480px] animate-pulse rounded-2xl bg-sand md:h-[560px]" />
              }
            >
              <Modell3D
                statusFor={statusFor}
                valgtBygg={bygg}
                aktivBolig={aktivId}
                onVelgBygg={velgBygg}
                onVelgBolig={setAktivId}
                antallPasser={passerIBygg}
              />
            </Suspense>
          ) : (
            <section
              className="rounded-2xl border border-line bg-surface p-4"
              aria-label={`Bygg ${listeBygg}, fasade ${side}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">Fasade {side}</h2>
                <Chip
                  onClick={() => setSide(side === "vest" ? "øst" : "vest")}
                  icon={<RotateCw size={16} aria-hidden />}
                >
                  Snu
                </Chip>
              </div>
              <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted">
                <span className="flex size-8 items-center justify-center rounded-full bg-mint text-primary">
                  <Sun size={18} aria-hidden />
                </span>
                {side === "vest"
                  ? "Sola går ned i vest – denne siden får kveldssol"
                  : "Sola står opp i øst – denne siden får morgensol"}
              </p>

              <div className="mx-auto max-w-sm">
                <div className="mx-6 h-3 rounded-t-lg bg-primary" aria-hidden />
                <div className="flex flex-col gap-2 rounded-b-lg bg-sand p-2 pl-0">
                  {ETASJER.map((e) => (
                    <div key={e} className="flex items-stretch gap-2">
                      <span className="flex w-8 shrink-0 items-center justify-center text-sm font-bold text-muted">
                        {e}.
                      </span>
                      {kolonner.map((k) => {
                        const b = boliger.find(
                          (x) =>
                            x.bygg === listeBygg &&
                            x.etasje === e &&
                            x.kolonne === k,
                        )!;
                        return (
                          <Rute
                            key={b.id}
                            bolig={b}
                            side={side}
                            aktiv={aktivId === b.id}
                            valgt={erValgt(b.id)}
                            passer={passer(b)}
                            onClick={() => setAktivId(b.id)}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
                <div className="h-1.5 rounded-full bg-primary" aria-hidden />
              </div>
            </section>
          )}

          <Forklaring vis3d={visning === "3d"} />
        </div>

        {aktiv ? (
          <InfoKort bolig={aktiv} onLukk={() => setAktivId(null)} />
        ) : (
          <aside className="hidden rounded-2xl border-2 border-dashed border-line p-5 text-muted md:sticky md:top-24 md:block">
            {visning === "3d"
              ? "Trykk på et bygg, og deretter på en leilighet, for å se detaljer."
              : "Trykk på en leilighet i modellen for å se detaljer."}
          </aside>
        )}
      </div>

      <ValgtBar />
    </>
  );
}

interface RuteProps {
  bolig: Bolig;
  side: Side;
  aktiv: boolean;
  valgt: boolean;
  passer: boolean;
  onClick: () => void;
}

function Rute({ bolig, side, aktiv, valgt, passer, onClick }: RuteProps) {
  const solgt = bolig.status === "solgt";
  const farge = solgt
    ? "hatch text-muted"
    : valgt
      ? "bg-primary text-surface"
      : passer
        ? "bg-eier-lavender text-ink border-2 border-eier-lavender"
        : "bg-surface text-muted border-2 border-line";
  const tilstand = solgt
    ? "solgt"
    : valgt
      ? "valgt"
      : passer
        ? "passer"
        : "passer ikke";
  const harSol = bolig.retning === side || bolig.retning === "sør";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${bolig.id}, ${tilstand}`}
      aria-pressed={aktiv}
      className={`relative flex min-h-16 flex-1 items-center justify-center gap-1 rounded-xl text-base font-bold transition-transform active:scale-95 ${farge} ${
        aktiv ? "ring-4 ring-ink ring-offset-2 ring-offset-sand" : ""
      }`}
    >
      {valgt && !solgt && <Check size={18} strokeWidth={3} aria-hidden />}
      {bolig.id}
      {harSol && !solgt && (
        <Sun
          size={14}
          aria-hidden
          className={`absolute top-1.5 right-1.5 ${valgt ? "text-surface" : "text-primary"}`}
        />
      )}
    </button>
  );
}

function Forklaring({ vis3d }: { vis3d: boolean }) {
  const items = [
    { cls: "bg-eier-lavender border-2 border-eier-lavender", tekst: "Passer" },
    { cls: "bg-primary text-surface", tekst: "Valgt", ikon: true },
    { cls: "hatch", tekst: "Solgt" },
    ...(vis3d ? [{ cls: "bg-[#f2c879]", tekst: "Reservert" }] : []),
    { cls: "bg-surface border-2 border-line", tekst: "Passer ikke" },
  ];
  return (
    <ul
      className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5"
      aria-label="Forklaring"
    >
      {items.map((i) => (
        <li key={i.tekst} className="flex items-center gap-2 font-semibold">
          <span
            className={`flex size-6 items-center justify-center rounded-md ${i.cls}`}
            aria-hidden
          >
            {"ikon" in i && i.ikon && <Check size={14} strokeWidth={3} />}
          </span>
          {i.tekst}
        </li>
      ))}
      {!vis3d && (
        <li className="col-span-2 flex items-center gap-2 text-sm text-muted sm:col-span-5">
          <Sun size={16} className="text-primary" aria-hidden /> = får sol på
          denne siden
        </li>
      )}
    </ul>
  );
}

function InfoKort({ bolig, onLukk }: { bolig: Bolig; onLukk: () => void }) {
  const { kriterier, erValgt, toggleValgt } = useApp();
  const m = match(bolig, kriterier);
  const valgt = erValgt(bolig.id);
  const solgt = bolig.status === "solgt";

  return (
    <>
      <button
        type="button"
        aria-label="Lukk"
        tabIndex={-1}
        onClick={onLukk}
        className="animate-fade-in fixed inset-0 z-40 cursor-default bg-ink/30 md:hidden"
      />
      <aside
        aria-label={`Detaljer for ${bolig.id}`}
        className="animate-slide-up fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-surface p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgb(0_0_0/0.12)] md:sticky md:top-24 md:animate-none md:rounded-2xl md:border md:border-line md:shadow-none"
      >
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line md:hidden"
          aria-hidden
        />
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-3xl font-extrabold">{bolig.id}</h2>
            <p className="text-muted">
              {bolig.rom} rom · {kvm(bolig.kvm)} · {etasje(bolig.etasje)}
            </p>
          </div>
          <button
            type="button"
            onClick={onLukk}
            aria-label="Lukk"
            className="-mt-1 -mr-2 flex size-11 items-center justify-center rounded-full hover:bg-sand"
          >
            <X size={22} aria-hidden />
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-xl font-bold">{kr(bolig.pris)}</span>
          <StatusDot status={bolig.status} />
        </div>
        <p className="mt-1 text-muted">
          {bolig.sol} · mot {bolig.retning}
        </p>

        {solgt ? (
          <p className="mt-4 rounded-2xl bg-sand p-4 font-semibold">
            Denne boligen er solgt.
          </p>
        ) : (
          <>
            {m.totalt > 0 && (
              <div className="mt-3">
                <Tag tone={m.passer ? "mint" : "sand"}>
                  Passer {m.oppfylt} av {m.totalt}
                </Tag>
              </div>
            )}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row md:flex-col">
              <Button to={`/bolig/${bolig.id}`} full>
                Se boligen
              </Button>
              <Button
                variant="secondary"
                full
                onClick={() => toggleValgt(bolig.id)}
                aria-pressed={valgt}
              >
                {valgt ? "Valgt ✓" : "Velg"}
              </Button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
