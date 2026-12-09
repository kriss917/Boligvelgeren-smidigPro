import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { House, Menu, RotateCcw, X } from "lucide-react";
import { useApp } from "../state/context";
import { useAuth } from "../features/auth/AuthContext";

// Det som ligger i headern, altså ikke i hamburgermenyen.
const desktopLenker = [
  /*mer intuetivt å trykke på icon Boligvelgeren logo*/
  /* { til: "/", tekst: "Alle boliger" },*/
  { til: "/modell", tekst: "Modellen" },
  { til: "/sammenlign", tekst: "Sammenlign" },
  { til: "/valgte", tekst: "Valgte boliger" },
  { til: "/meld-interesse", tekst: "Meld interesse" },
];

const menyLenker = [
  { til: "/", tekst: "Alle boliger" },
  /* finnes allerede en knapp på boliger til salgs på dette */
  /* { til: "/viktig", tekst: "Hva er viktig for deg?" },*/
  /* { til: "/passer", tekst: "Det som passer" }, */
  { til: "/modell", tekst: "Modellen" },
  { til: "/valgte", tekst: "Valgte boliger" },
  { til: "/sammenlign", tekst: "Sammenlign" },
  { til: "/meld-interesse", tekst: "Meld interesse" },
];

function Teller({ n }: { n: number }) {
  if (n === 0) return null;
  return (
      <span className="ml-1.5 inline-flex min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-xs font-bold text-eier-orange">
      {n}
    </span>
  );
}

export function Header() {
  const [apen, setApen] = useState(false);
  const { valgte, reset, visToast } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();

  const authLenke = user
      ? { til: "/profil", tekst: "Profil" }
      : { til: "/login", tekst: "Logg inn" };

  const alleMenyLenker = [...menyLenker, authLenke];

  const startPaNytt = () => {
    reset();
    setApen(false);
    navigate("/");
    visToast("Alt er nullstilt");
  };

  return (
      <header className="sticky top-0 z-40 bg-eier-orange">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 md:h-21">
          <Link
              to="/"
              className="flex min-h-11 items-center gap-2 text-lg font-extrabold text-white focus-visible:outline-white"
          >
            <House size={24} className="text-white" aria-hidden />
            Boligvelgeren
          </Link>

          <div className="flex items-center gap-1">
            <nav
                aria-label="Hovedmeny"
                className="hidden items-center gap-1 min-[826px]:flex"
            >
              {desktopLenker.map((l) => (
                  <NavLink
                      key={l.til}
                      to={l.til}
                      end
                      className={({ isActive }) =>
                          `relative inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-white ${
                              isActive
                                  ? "after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-white"
                                  : ""
                          }`
                      }
                  >
                    {l.tekst}
                    {l.til === "/valgte" && <Teller n={valgte.length} />}
                  </NavLink>
              ))}
            </nav>

            <div className="relative">
              <button
                  type="button"
                  aria-expanded={apen}
                  aria-label={apen ? "Lukk meny" : "Åpne meny"}
                  onClick={() => setApen((a) => !a)}
                  className="relative flex min-[826px]:hidden size-11 items-center justify-center rounded-xl text-white hover:bg-white/10 focus-visible:outline-white"
              >
                {apen ? (
                    <X size={26} aria-hidden />
                ) : (
                    <Menu size={26} aria-hidden />
                )}
                {!apen && valgte.length > 0 && (
                    <span
                        className="absolute top-1 right-1 size-2.5 rounded-full bg-white min-[826px]:hidden"
                        aria-hidden
                    />
                )}
              </button>

              {apen && (
                  <div className="min-[826px]:hidden">
                    <button
                        type="button"
                        aria-label="Lukk meny"
                        tabIndex={-1}
                        className="fixed inset-0 top-16 cursor-default md:top-21 bg-ink/20"
                        onClick={() => setApen(false)}
                    />
                    <div className="animate-fade-in absolute right-0 top-13 w-72 overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-lg">
                      <ul>
                        {alleMenyLenker.map((l) => (
                            <li key={l.til}>
                              <NavLink
                                  to={l.til}
                                  end
                                  onClick={() => setApen(false)}
                                  className={({ isActive }) =>
                                      `flex min-h-12 items-center rounded-xl px-3 font-semibold hover:bg-sand ${
                                          isActive ? "bg-sand text-primary" : "text-ink"
                                      }`
                                  }
                              >
                                {l.tekst}
                                {l.til === "/valgte" && <Teller n={valgte.length} />}
                              </NavLink>
                            </li>
                        ))}
                      </ul>
                      <div className="mt-2 border-t border-line pt-2">
                        <button
                            type="button"
                            onClick={startPaNytt}
                            className="flex min-h-12 w-full items-center gap-2 rounded-xl px-3 font-semibold text-muted hover:bg-sand"
                        >
                          <RotateCcw size={18} aria-hidden />
                          Start på nytt
                        </button>
                      </div>
                    </div>
                  </div>
              )}
            </div>

            <div>
              <button
                  type="button"
                  onClick={() => navigate(authLenke.til)}
                  className="hidden min-[826px]:flex min-h-12 items-center gap-2 rounded-xl px-3 font-semibold text-white bg-danger hover:bg-white/10"
              >
                {authLenke.tekst}
              </button>
            </div>
          </div>
        </div>
      </header>
  );
}