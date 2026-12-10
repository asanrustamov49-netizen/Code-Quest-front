import { useId } from "react";

/**
 * Иллюстрированные аватары — коты CodeQuest. Глаза по канону маскота (design/MASCOT.md):
 * белый белок, тёмный зрачок с бликом. Векторные: чёткие в любом размере.
 * В `profile.avatar` хранится `character:<id>` — backend формат не проверяет (docs/API.md).
 */

type Fur = { fur: string; ear: string; muzzle: string; mark?: string; pattern?: "stripes" | "patch" | "calico" | "points" };
type Accessory = "laptop" | "glasses" | "headphones" | "crown" | "scarf" | "bow" | "beanie" | "none";
type Backdrop = [string, string];

const FURS = {
  ginger: { fur: "#f0a35e", ear: "#ffc9a8", muzzle: "#fde4cf", mark: "#d47f33", pattern: "stripes" },
  grey: { fur: "#a3acbe", ear: "#f6c1cf", muzzle: "#eceff5", mark: "#7d879b", pattern: "stripes" },
  black: { fur: "#2f3346", ear: "#f59ab4", muzzle: "#454b63" },
  white: { fur: "#fbfbfe", ear: "#ffc6d5", muzzle: "#ffffff", mark: "#e6e8f2" },
  siamese: { fur: "#f3e6d2", ear: "#8b6a56", muzzle: "#7c5c49", mark: "#8b6a56", pattern: "points" },
  tabby: { fur: "#b07f55", ear: "#f3c3a6", muzzle: "#efd9c4", mark: "#6f4a2f", pattern: "stripes" },
  calico: { fur: "#fdfcf9", ear: "#ffc6d5", muzzle: "#ffffff", mark: "#e58b3a", pattern: "calico" },
  brand: { fur: "var(--c-primary)", ear: "#ffb3c8", muzzle: "#ffffff", mark: "var(--c-violet)" },
} satisfies Record<string, Fur>;

const BACKDROPS = {
  peach: ["#ffe9dc", "#ffcfb3"],
  sky: ["#e1eeff", "#bcd6ff"],
  lilac: ["#efeaff", "#d8ccff"],
  night: ["#27305e", "#151b3d"],
  mint: ["#ddf7ea", "#b3ecd0"],
  rose: ["#ffe6ee", "#ffc8d8"],
  sun: ["#fff4d1", "#ffe08f"],
  slate: ["#eef1f6", "#d3d9e5"],
} satisfies Record<string, Backdrop>;

type Cat = { id: CatId; fur: keyof typeof FURS; accessory: Accessory; backdrop: keyof typeof BACKDROPS; tint?: string };

export type CatId =
  | "coder"
  | "professor"
  | "nightBuild"
  | "teamLead"
  | "siamese"
  | "mascot"
  | "gentleman"
  | "hacker"
  | "dj"
  | "senior"
  | "junior"
  | "mentor";

/** Порядок — как в окне выбора. Подписи — словарь `characters`. */
export const CATS: Cat[] = [
  { id: "mascot", fur: "brand", accessory: "none", backdrop: "slate" },
  { id: "coder", fur: "ginger", accessory: "laptop", backdrop: "peach" },
  { id: "professor", fur: "grey", accessory: "glasses", backdrop: "sky" },
  { id: "nightBuild", fur: "black", accessory: "headphones", backdrop: "lilac", tint: "#7c5cff" },
  { id: "teamLead", fur: "white", accessory: "crown", backdrop: "night" },
  { id: "siamese", fur: "siamese", accessory: "scarf", backdrop: "mint", tint: "#e5484d" },
  { id: "gentleman", fur: "calico", accessory: "bow", backdrop: "rose", tint: "#2447d6" },
  { id: "hacker", fur: "tabby", accessory: "beanie", backdrop: "sun", tint: "#1f2a44" },
  { id: "dj", fur: "ginger", accessory: "headphones", backdrop: "mint", tint: "#16a34a" },
  { id: "senior", fur: "black", accessory: "glasses", backdrop: "sky" },
  { id: "junior", fur: "white", accessory: "laptop", backdrop: "sky" },
  { id: "mentor", fur: "tabby", accessory: "glasses", backdrop: "lilac" },
];

export const findCat = (id: string) => CATS.find((c) => c.id === id);

const INK = "#141a33";

export function CatAvatar({ cat, className }: { cat: Cat; className?: string }) {
  const uid = useId();
  const f: Fur = FURS[cat.fur];
  const [top, bottom] = BACKDROPS[cat.backdrop];
  const tint = cat.tint ?? "#2447d6";
  const lowered = cat.accessory === "laptop";
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <radialGradient id={`${uid}sh`} cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" fill={`url(#${uid}bg)`} />

      <g transform={lowered ? "translate(0 4)" : undefined}>
        {/* плечи */}
        <ellipse cx="32" cy="70" rx="22" ry="15" fill={f.fur} />
        <ellipse cx="32" cy="70" rx="22" ry="15" fill="#000" opacity="0.08" />
        {/* уши */}
        <path d="M13.5 31 L16.5 8.5 L30 20 Z" fill={f.fur} strokeLinejoin="round" stroke={f.fur} strokeWidth="2" />
        <path d="M50.5 31 L47.5 8.5 L34 20 Z" fill={f.fur} strokeLinejoin="round" stroke={f.fur} strokeWidth="2" />
        <path d="M17.6 14 L19 25.5 L26.2 20.2 Z" fill={f.ear} />
        <path d="M46.4 14 L45 25.5 L37.8 20.2 Z" fill={f.ear} />
        {/* голова */}
        <ellipse cx="32" cy="36" rx="19.5" ry="17" fill={f.fur} />
        {f.fur === FURS.white.fur || f.fur === FURS.calico.fur ? (
          <ellipse cx="32" cy="36" rx="19.5" ry="17" fill="none" stroke="#000" strokeOpacity="0.06" />
        ) : null}
        {f.pattern === "stripes" && (
          <g stroke={f.mark} strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M32 20.5 V26" />
            <path d="M26.6 21.6 L28 26.2" />
            <path d="M37.4 21.6 L36 26.2" />
            <path d="M13.6 35 H18.4 M13.9 39.4 H18.2" />
            <path d="M50.4 35 H45.6 M50.1 39.4 H45.8" />
          </g>
        )}
        {f.pattern === "calico" && (
          <>
            <path d="M14 30 Q18 19 29 20 Q27 30 18 36 Q14 35 14 30Z" fill={f.mark} />
            <path d="M50 31 Q48 22 39.5 21 Q40 28 45.5 33 Q49.5 34 50 31Z" fill="#3a3a48" />
          </>
        )}
        {f.pattern === "points" && <ellipse cx="32" cy="44" rx="12" ry="8.5" fill={f.mark} opacity="0.55" />}
        {/* мордочка и щёки */}
        <ellipse cx="32" cy="44.2" rx="8.6" ry="5.8" fill={f.muzzle} />
        <circle cx="20.5" cy="44" r="2.6" fill="#ff8fb1" opacity="0.35" />
        <circle cx="43.5" cy="44" r="2.6" fill="#ff8fb1" opacity="0.35" />
        {/* глаза: белок, зрачок, блик */}
        <ellipse cx="24.8" cy="36" rx="4.3" ry="4.9" fill="#fff" />
        <ellipse cx="39.2" cy="36" rx="4.3" ry="4.9" fill="#fff" />
        <circle cx="25.4" cy="36.8" r="2.7" fill={INK} />
        <circle cx="39.8" cy="36.8" r="2.7" fill={INK} />
        <circle cx="26.4" cy="35.6" r="0.95" fill="#fff" />
        <circle cx="40.8" cy="35.6" r="0.95" fill="#fff" />
        {/* нос и рот */}
        <path d="M29.9 41.6 H34.1 L32 43.9 Z" fill="#ff8fb1" strokeLinejoin="round" stroke="#ff8fb1" strokeWidth="0.6" />
        <path d="M32 43.9 Q30.6 46.3 28.6 45.3 M32 43.9 Q33.4 46.3 35.4 45.3" fill="none" stroke={INK} strokeOpacity="0.7" strokeWidth="0.9" strokeLinecap="round" />
        <ellipse cx="32" cy="36" rx="19.5" ry="17" fill={`url(#${uid}sh)`} />

        <AccessoryLayer kind={cat.accessory} tint={tint} />
      </g>
      {lowered && <Laptop />}
    </svg>
  );
}

function AccessoryLayer({ kind, tint }: { kind: Accessory; tint: string }) {
  switch (kind) {
    case "glasses":
      return (
        <g fill="#fff" fillOpacity="0.18" stroke={INK} strokeWidth="1.6">
          <circle cx="24.8" cy="36.2" r="5.9" />
          <circle cx="39.2" cy="36.2" r="5.9" />
          <path d="M30.7 35.6 Q32 34.6 33.3 35.6" fill="none" />
        </g>
      );
    case "headphones":
      return (
        <g>
          <path d="M11.5 36 Q11.5 13 32 13 Q52.5 13 52.5 36" fill="none" stroke="#2b3047" strokeWidth="3.4" strokeLinecap="round" />
          <rect x="7.5" y="30" width="8" height="14" rx="3.6" fill={tint} />
          <rect x="48.5" y="30" width="8" height="14" rx="3.6" fill={tint} />
          <rect x="7.5" y="30" width="8" height="14" rx="3.6" fill="#fff" opacity="0.18" />
        </g>
      );
    case "crown":
      return (
        <g>
          <path d="M21.5 21 L23.2 10.5 L28 16.2 L32 8.5 L36 16.2 L40.8 10.5 L42.5 21 Z" fill="#f6bf35" stroke="#d99a12" strokeWidth="0.9" strokeLinejoin="round" />
          <circle cx="32" cy="16.6" r="1.6" fill="#e5484d" />
          <circle cx="26" cy="18" r="1.1" fill="#3b82f6" />
          <circle cx="38" cy="18" r="1.1" fill="#3b82f6" />
        </g>
      );
    case "scarf":
      return (
        <g>
          <path d="M15 51 Q32 59 49 51 L49.5 57 Q32 65 14.5 57 Z" fill={tint} />
          <path d="M38 55 L41 64 L46 62.5 L43 54 Z" fill={tint} />
          <path d="M15 51 Q32 59 49 51 L49.2 53 Q32 61 14.8 53 Z" fill="#fff" opacity="0.2" />
        </g>
      );
    case "bow":
      return (
        <g transform="translate(32 55.5)">
          <path d="M0 0 L-7 -4 Q-8.5 0 -7 4 Z M0 0 L7 -4 Q8.5 0 7 4 Z" fill={tint} />
          <circle r="2" fill={tint} />
          <circle r="2" fill="#000" opacity="0.15" />
        </g>
      );
    case "beanie":
      return (
        <g>
          <path d="M12.5 27 Q14 8 32 8 Q50 8 51.5 27 Z" fill={tint} />
          <path d="M18 23 Q19 11 26 10 M32 9 V24 M46 23 Q45 11 38 10" stroke="#fff" strokeOpacity="0.12" strokeWidth="1.6" fill="none" />
          <rect x="11" y="23.5" width="42" height="6" rx="3" fill={tint} />
          <rect x="11" y="23.5" width="42" height="6" rx="3" fill="#fff" opacity="0.16" />
          <circle cx="32" cy="7" r="3.6" fill="#f6bf35" />
        </g>
      );
    default:
      return null;
  }
}

/** Ноутбук перед котом-кодером: крышка с маленьким знаком кода. */
function Laptop() {
  return (
    <g>
      <rect x="11" y="49" width="42" height="17" rx="3" fill="#cfd6e6" />
      <rect x="11" y="49" width="42" height="17" rx="3" fill="none" stroke="#000" strokeOpacity="0.08" />
      <path d="M28.5 54.5 L26 57 L28.5 59.5 M35.5 54.5 L38 57 L35.5 59.5 M33 54 L31 60" fill="none" stroke="#2447d6" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}
