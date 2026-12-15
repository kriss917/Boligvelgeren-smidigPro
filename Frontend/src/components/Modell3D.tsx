import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas, type ThreeEvent } from "@react-three/fiber";
import {
  CameraControls,
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  useGLTF,
} from "@react-three/drei";
import { Maximize2, RotateCw, Sun } from "lucide-react";
import * as THREE from "three";
import type { Bygg } from "../data/boliger";

export type Visningsstatus =
  | "passer"
  | "valgt"
  | "solgt"
  | "reservert"
  | "passerIkke";

const MODELL_URL = "/models/boligvelger-bygg.glb";
const ER_BOLIG = /^[ABC]-\d{3}$/;
const ER_BYGG = /^Bygg[ _][ABC]$/; // GLTFLoader gjør mellomrom om til _

/* ---------- Farger fra Tailwind-temaet ---------- */
const css = (navn: string, reserve: string) =>
  (typeof window !== "undefined" &&
    getComputedStyle(document.documentElement)
      .getPropertyValue(`--color-${navn}`)
      .trim()) ||
  reserve;

const lagFarger = (): Record<Visningsstatus, string> => ({
  passer: css("eier-lavender", "#b8b2f7"),
  valgt: css("primary", "#4b32b8"),
  solgt: css("line", "#c9c7c2"),
  reservert: "#f2c879",
  passerIkke: css("surface", "#ffffff"),
});

/* ---------- Solberegning (NOAA) for Bjørvika ---------- */
const LAT = 59.907;
const LON = 10.753;
const RAD = Math.PI / 180;

// Fast dato: 20. mars (vårjevndøgn), norsk normaltid (UTC+1)
const SOLDATO = { mnd: 2, dag: 20, utc: 1 };

function solposisjon(t: Date) {
  const jd = t.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545) / 36525;
  const L0 = (280.46646 + T * (36000.76983 + 0.0003032 * T)) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const Mr = M * RAD;
  const C =
    Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * Mr) * 0.000289;
  const om = 125.04 - 1934.136 * T;
  const lam = L0 + C - 0.00569 - 0.00478 * Math.sin(om * RAD);
  const eps0 =
    23 +
    (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * Math.cos(om * RAD);
  const dek = Math.asin(Math.sin(eps * RAD) * Math.sin(lam * RAD));
  const y = Math.tan((eps * RAD) / 2) ** 2;
  const L0r = L0 * RAD;
  const eot =
    (4 / RAD) *
    (y * Math.sin(2 * L0r) -
      2 * e * Math.sin(Mr) +
      4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r) -
      0.5 * y * y * Math.sin(4 * L0r) -
      1.25 * e * e * Math.sin(2 * Mr));
  const min = t.getUTCHours() * 60 + t.getUTCMinutes() + t.getUTCSeconds() / 60;
  const tst = (((min + eot + 4 * LON) % 1440) + 1440) % 1440;
  const ha = (tst / 4 - 180) * RAD;
  const lat = LAT * RAD;
  const cz =
    Math.sin(lat) * Math.sin(dek) +
    Math.cos(lat) * Math.cos(dek) * Math.cos(ha);
  const hoyde = Math.PI / 2 - Math.acos(Math.min(1, Math.max(-1, cz)));
  const azimut =
    (Math.atan2(
      Math.sin(ha),
      Math.cos(ha) * Math.sin(lat) - Math.tan(dek) * Math.cos(lat),
    ) +
      Math.PI) %
    (2 * Math.PI);
  return { azimut, hoyde }; // radianer; azimut fra nord med klokka
}

const RETNINGER = [
  "nord",
  "nordøst",
  "øst",
  "sørøst",
  "sør",
  "sørvest",
  "vest",
  "nordvest",
];
const himmelretning = (az: number) => RETNINGER[Math.round(az / RAD / 45) % 8];
const klokke = (t: number) =>
  `${String(Math.floor(t)).padStart(2, "0")}:${String(Math.round((t % 1) * 60)).padStart(2, "0")}`;

type Sol = { retning: THREE.Vector3; styrke: number; varme: number };

/* ---------- Props ---------- */
interface Props {
  statusFor: (id: string) => Visningsstatus;
  valgtBygg: Bygg | null;
  aktivBolig?: string | null;
  onVelgBygg: (bygg: Bygg | null) => void;
  onVelgBolig: (id: string) => void;
  antallPasser?: (bygg: Bygg) => number;
  onSolBoliger?: (ids: string[]) => void;
}

function finnForelder(o: THREE.Object3D | null, re: RegExp) {
  while (o && !re.test(o.name)) o = o.parent;
  return o;
}

/* ---------- Scene ---------- */
function Scene({
  statusFor,
  valgtBygg,
  aktivBolig,
  onVelgBygg,
  onVelgBolig,
  antallPasser,
  controls,
  sol,
  onISol,
}: Props & {
  controls: RefObject<CameraControls | null>;
  sol: Sol;
  onISol: (ids: string[]) => void;
}) {
  const { scene } = useGLTF(MODELL_URL);
  const [hover, setHover] = useState<string | null>(null);
  const FARGE = useMemo(lagFarger, []);

  const { boliger, bygg, alleBygg, etiketter, hindringer, prover } =
    useMemo(() => {
      const boliger = new Map<string, THREE.Mesh>();
      const bygg = new Map<Bygg, THREE.Object3D>();
      const hindringer: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.castShadow = o.name !== "Gressplen";
          o.receiveShadow = true;
          o.material = Array.isArray(o.material)
            ? o.material.map((m) => m.clone())
            : (o.material as THREE.Material).clone();
          if (ER_BOLIG.test(o.name)) boliger.set(o.name, o);
          if (o.name !== "Gressplen") hindringer.push(o);
        }
        if (ER_BYGG.test(o.name)) bygg.set(o.name.slice(-1) as Bygg, o);
      });
      scene.updateMatrixWorld(true);

      const alleBygg = new THREE.Box3();
      const etiketter: [Bygg, THREE.Vector3][] = [];
      bygg.forEach((obj, id) => {
        const box = new THREE.Box3().setFromObject(obj);
        alleBygg.union(box);
        etiketter.push([
          id,
          new THREE.Vector3(
            (box.min.x + box.max.x) / 2,
            box.max.y + 3,
            (box.min.z + box.max.z) / 2,
          ),
        ]);
      });
      if (alleBygg.isEmpty()) alleBygg.setFromObject(scene);
      etiketter.sort(([a], [b]) => a.localeCompare(b));

      // Prøvepunkter like utenfor hver fasade på hver leilighet
      const prover: { id: string; p: THREE.Vector3; n: THREE.Vector3 }[] = [];
      const ut = 0.45;
      boliger.forEach((mesh, id) => {
        const b = new THREE.Box3().setFromObject(mesh);
        const c = b.getCenter(new THREE.Vector3());
        prover.push(
          {
            id,
            p: new THREE.Vector3(b.max.x + ut, c.y, c.z),
            n: new THREE.Vector3(1, 0, 0),
          },
          {
            id,
            p: new THREE.Vector3(b.min.x - ut, c.y, c.z),
            n: new THREE.Vector3(-1, 0, 0),
          },
          {
            id,
            p: new THREE.Vector3(c.x, c.y, b.max.z + ut),
            n: new THREE.Vector3(0, 0, 1),
          },
          {
            id,
            p: new THREE.Vector3(c.x, c.y, b.min.z - ut),
            n: new THREE.Vector3(0, 0, -1),
          },
        );
      });
      return { boliger, bygg, alleBygg, etiketter, hindringer, prover };
    }, [scene]);

  // Hvilke boliger har direkte sol nå? (fasaden vender mot sola og ingenting skygger)
  const iSol = useMemo(() => {
    const s = new Set<string>();
    if (sol.styrke < 0.02) return s;
    const rc = new THREE.Raycaster();
    rc.far = 400;
    for (const { id, p, n } of prover) {
      if (s.has(id) || n.dot(sol.retning) < 0.08) continue;
      rc.set(p, sol.retning);
      if (rc.intersectObjects(hindringer, false).length === 0) s.add(id);
    }
    return s;
  }, [prover, hindringer, sol]);

  useEffect(() => onISol([...iSol]), [iSol, onISol]);

  // Farger: status + hover/aktiv + sol
  useEffect(() => {
    boliger.forEach((mesh, id) => {
      const m = mesh.material as THREE.MeshStandardMaterial;
      m.color.set(FARGE[statusFor(id)]);
      if (id === aktivBolig) {
        m.emissive.set(FARGE.valgt);
        m.emissiveIntensity = 0.35;
      } else if (id === hover) {
        m.emissive.set("#ffffff");
        m.emissiveIntensity = 0.25;
      } else if (iSol.has(id)) {
        m.emissive.set("#ffc23d");
        m.emissiveIntensity = 0.45;
      } else {
        m.emissive.set("#000000");
        m.emissiveIntensity = 0;
      }
    });
  }, [boliger, statusFor, hover, aktivBolig, FARGE, iSol]);

  // Ton ned bygg som ikke er valgt
  useEffect(() => {
    bygg.forEach((obj, id) => {
      const dempet = valgtBygg !== null && id !== valgtBygg;
      obj.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m.userData.orgOpacity === undefined) {
            m.userData.orgOpacity = m.opacity;
            m.userData.orgTransparent = m.transparent;
          }
          m.transparent = dempet || m.userData.orgTransparent;
          m.opacity = dempet ? 0.25 : m.userData.orgOpacity;
          m.depthWrite = !dempet;
          m.needsUpdate = true;
        });
      });
    });
  }, [bygg, valgtBygg]);

  // Kamera
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const glatt = !window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;
    const mal = valgtBygg ? bygg.get(valgtBygg) : undefined;
    if (mal)
      c.fitToBox(mal, glatt, {
        paddingTop: 4,
        paddingBottom: 2,
        paddingLeft: 4,
        paddingRight: 4,
      });
    else
      c.fitToBox(alleBygg, glatt, {
        paddingTop: 6,
        paddingBottom: 6,
        paddingLeft: 6,
        paddingRight: 6,
      });
  }, [valgtBygg, bygg, alleBygg, controls]);

  useEffect(() => () => void (document.body.style.cursor = "auto"), []);

  const finnTreff = (e: { object: THREE.Object3D }) => {
    const bolig = finnForelder(e.object, ER_BOLIG);
    const b = finnForelder(e.object, ER_BYGG);
    return {
      bolig: bolig?.name ?? null,
      bygg: b ? (b.name.slice(-1) as Bygg) : null,
    };
  };

  const lysfarge = useMemo(
    () =>
      new THREE.Color("#ffa65c").lerp(new THREE.Color("#fff4e3"), sol.varme),
    [sol.varme],
  );

  return (
    <>
      <ambientLight intensity={0.12 + 0.25 * sol.styrke} />
      <directionalLight
        position={sol.retning.clone().multiplyScalar(120)}
        intensity={3 * sol.styrke}
        color={lysfarge}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-far={300}
      />
      {/* Lokalt omgivelseslys – preset="city" henter en HDR-fil fra nettet og krasjer siden hvis den feiler */}
      <Environment
        resolution={128}
        environmentIntensity={0.25 + 0.75 * sol.styrke}
      >
        <color attach="background" args={["#8f98a3"]} />
        <Lightformer
          form="rect"
          intensity={2}
          color="#ffffff"
          position={[0, 8, 0]}
          scale={[12, 12, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1}
          color="#dfe9f5"
          position={[-8, 2, 4]}
          scale={[8, 4, 1]}
          target={[0, 0, 0]}
        />
      </Environment>

      <primitive
        object={scene}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          const { bolig, bygg: b } = finnTreff(e);
          setHover(bolig && b === valgtBygg ? bolig : null);
          document.body.style.cursor = bolig || b ? "pointer" : "auto";
        }}
        onPointerOut={() => {
          setHover(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          const { bolig, bygg: b } = finnTreff(e);
          if (!b) return;
          if (b !== valgtBygg) onVelgBygg(b);
          else if (bolig) onVelgBolig(bolig);
        }}
      />

      {etiketter.map(([id, pos]) => (
        <Html key={id} position={pos} center zIndexRange={[10, 0]}>
          <button
            type="button"
            onClick={() => onVelgBygg(valgtBygg === id ? null : id)}
            className={`whitespace-nowrap rounded-full px-3 py-1 text-sm font-bold shadow ${
              valgtBygg === id
                ? "bg-primary text-surface"
                : "bg-surface text-ink"
            }`}
          >
            Bygg {id}
            {antallPasser && (
              <span className="ml-1 font-normal opacity-80">
                · {antallPasser(id)} passer
              </span>
            )}
          </button>
        </Html>
      ))}
    </>
  );
}

/* ---------- Komponent med sol-slider ---------- */
export default function Modell3D(props: Props) {
  const controls = useRef<CameraControls | null>(null);
  const [timer, setTimer] = useState(14);
  const [solIds, setSolIds] = useState<string[]>([]);
  const { onSolBoliger } = props;

  const posisjon = useMemo(() => {
    const t = new Date(
      Date.UTC(new Date().getFullYear(), SOLDATO.mnd, SOLDATO.dag) +
        (timer - SOLDATO.utc) * 3600000,
    );
    return solposisjon(t);
  }, [timer]);

  const sol = useMemo<Sol>(() => {
    const { azimut, hoyde } = posisjon;
    const retning = new THREE.Vector3(
      Math.sin(azimut) * Math.cos(hoyde),
      Math.sin(hoyde),
      -Math.cos(azimut) * Math.cos(hoyde), // nord = -Z i three.js
    ).normalize();
    const grader = hoyde / RAD;
    return {
      retning,
      styrke: THREE.MathUtils.smoothstep(grader, -1, 8),
      varme: THREE.MathUtils.smoothstep(grader, 2, 25),
    };
  }, [posisjon]);

  const onISol = useCallback(
    (ids: string[]) => {
      setSolIds(ids);
      onSolBoliger?.(ids);
    },
    [onSolBoliger],
  );

  const grader = posisjon.hoyde / RAD;
  const soltekst =
    grader <= 0
      ? "Sola er under horisonten"
      : `Sol fra ${himmelretning(posisjon.azimut)} · ${solIds.length} ${
          solIds.length === 1 ? "bolig" : "boliger"
        } i sol`;

  const bakgrunn = `color-mix(in srgb, #e9eef3 ${Math.round(sol.styrke * 100)}%, #8d96ad)`;

  return (
    <div
      className="relative h-[520px] w-full overflow-hidden rounded-2xl border border-line md:h-[600px]"
      style={{ background: bakgrunn }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [-35, 42, 80], fov: 35, near: 0.5, far: 1000 }}
      >
        <Suspense fallback={null}>
          <Scene {...props} controls={controls} sol={sol} onISol={onISol} />
          <ContactShadows
            position={[0, 0.01, 0]}
            opacity={0.3 * sol.styrke}
            scale={140}
            blur={2.5}
            far={20}
          />
        </Suspense>
        <CameraControls
          ref={controls}
          minPolarAngle={0.25}
          maxPolarAngle={Math.PI / 2.15}
          minDistance={20}
          maxDistance={180}
        />
      </Canvas>

      {/* Kamera-knapper */}
      <div className="absolute top-3 left-3 flex gap-2">
        <button
          type="button"
          onClick={() => props.onVelgBygg(null)}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold shadow hover:bg-line"
        >
          <Maximize2 size={16} aria-hidden /> Oversikt
        </button>
        <button
          type="button"
          onClick={() => controls.current?.rotate(Math.PI, 0, true)}
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold shadow hover:bg-line"
        >
          <RotateCw size={16} aria-hidden /> Snu
        </button>
      </div>

      <p className="pointer-events-none absolute top-3 right-3 hidden rounded-full bg-surface/90 px-3 py-1 text-xs text-muted sm:block">
        {props.valgtBygg
          ? "Trykk på en leilighet · dra for å rotere"
          : "Trykk på et bygg · dra for å rotere"}
      </p>

      {/* Sol-slider */}
      <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-2xl bg-surface/95 px-4 py-3 shadow-lg">
        <Sun size={20} className="shrink-0 text-primary" aria-hidden />
        <span className="w-12 shrink-0 text-lg font-extrabold tabular-nums">
          {klokke(timer)}
        </span>
        <input
          type="range"
          min={5}
          max={22}
          step={0.25}
          value={timer}
          onChange={(e) => setTimer(Number(e.target.value))}
          aria-label="Klokkeslett for solforhold"
          aria-valuetext={`Klokken ${klokke(timer)}`}
          className="w-full accent-[var(--color-primary)]"
        />
        <span className="hidden shrink-0 text-sm font-semibold text-muted md:inline">
          {soltekst}
        </span>
      </div>
    </div>
  );
}

useGLTF.preload(MODELL_URL);
