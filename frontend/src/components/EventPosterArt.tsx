import { useState, type ReactNode } from "react"

const INK = "#35090f"
const HALDI = "#f2b021"
const MALAI = "#f9e9c0"
const SINDOOR = "#c8321f"
const RANI = "#c9216a"
const MOR = "#0f7365"
const NEEL = "#1f3a86"

/** ground, second ground, title, title shade, border, border dots */
const PALETTES = [
  [SINDOOR, "#b02817", HALDI, INK, NEEL, HALDI],
  [NEEL, "#294a9f", HALDI, SINDOOR, INK, HALDI],
  [HALDI, "#e39a18", SINDOOR, INK, MOR, MALAI],
  [MOR, "#158375", MALAI, INK, INK, HALDI],
  [RANI, "#b1195a", MALAI, NEEL, HALDI, INK],
  [MALAI, "#f1d998", SINDOOR, INK, SINDOOR, MALAI],
] as const

const line = {
  stroke: INK,
  strokeWidth: 5,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
}

const MOTIFS: Record<string, ReactNode> = {
  computer: (
    <g {...line}>
      <rect x="-72" y="-66" width="144" height="108" rx="12" fill={MALAI} />
      <rect x="-56" y="-52" width="112" height="78" rx="8" fill={NEEL} />
      <path
        d="M-26 -30 L-42 -13 L-26 4 M26 -30 L42 -13 L26 4 M10 -36 L-10 10"
        fill="none"
        stroke={HALDI}
        strokeWidth="7"
      />
      <path d="M-24 42 H24 L32 58 H-32 Z" fill={HALDI} />
      <rect x="-82" y="62" width="164" height="26" rx="6" fill={MALAI} />
      <path
        d="M-66 75 H66"
        stroke={SINDOOR}
        strokeWidth="7"
        strokeDasharray="1 13"
      />
    </g>
  ),
  robot: (
    <g {...line}>
      <path d="M0 -66 V-86" />
      <circle cy="-90" r="8" fill={SINDOOR} />
      <rect x="-58" y="-66" width="116" height="88" rx="16" fill={HALDI} />
      <rect x="-72" y="-40" width="14" height="34" rx="5" fill={MOR} />
      <rect x="58" y="-40" width="14" height="34" rx="5" fill={MOR} />
      <circle cx="-24" cy="-32" r="14" fill={MALAI} />
      <circle cx="24" cy="-32" r="14" fill={MALAI} />
      <circle cx="-22" cy="-31" r="4" fill={INK} />
      <circle cx="26" cy="-31" r="4" fill={INK} />
      <path
        d="M0 -4 C-10 -14 -30 -10 -34 -2 C-40 2 -46 -4 -44 -10 C-52 6 -34 16 -20 10 C-10 8 -4 4 0 -1 C4 4 10 8 20 10 C34 16 52 6 44 -10 C46 -4 40 2 34 -2 C30 -10 10 -14 0 -4 Z"
        fill={INK}
        strokeWidth="2"
      />
      <path
        d="M-44 88 V48 Q-44 30 -26 30 H26 Q44 30 44 48 V88 Z"
        fill={MALAI}
      />
      <circle cx="0" cy="58" r="13" fill={SINDOOR} />
    </g>
  ),
  book: (
    <g {...line}>
      <path
        d="M0 -34 C-26 -54 -62 -54 -84 -44 V52 C-62 42 -26 42 0 62 C26 42 62 42 84 52 V-44 C62 -54 26 -54 0 -34 Z"
        fill={MALAI}
      />
      <path d="M0 -34 V62" />
      <path
        d="M-66 -24 C-50 -30 -34 -28 -18 -20 M-66 0 C-50 -6 -34 -4 -18 4 M-66 24 C-50 18 -34 20 -18 28"
        fill="none"
        stroke={RANI}
      />
      <path d="M70 -92 L84 -80 L38 10 L22 20 L24 0 Z" fill={HALDI} />
      <path d="M24 0 L38 10 L22 20 Z" fill={INK} />
    </g>
  ),
  megaphone: (
    <g {...line}>
      <path d="M-30 14 L-14 66 H12 L0 18" fill={MOR} />
      <path
        d="M-58 -24 H-24 L54 -68 V66 L-24 24 H-58 Q-72 24 -72 0 Q-72 -24 -58 -24 Z"
        fill={HALDI}
      />
      <path d="M-24 -24 V24" />
      <ellipse cx="54" cy="-1" rx="15" ry="67" fill={SINDOOR} />
      <path
        d="M82 -34 L98 -46 M88 0 H108 M82 34 L98 46"
        stroke={MALAI}
        strokeWidth="8"
      />
    </g>
  ),
  ghungroo: (
    <g {...line}>
      {[0, 1].map((r) => (
        <g key={r} transform={`translate(0 ${r * 46 - 40})`}>
          <path
            d="M-84 -20 Q0 54 84 -20"
            fill="none"
            stroke={r ? RANI : MOR}
            strokeWidth="12"
          />
          {[-72, -44, -15, 15, 44, 72].map((x) => {
            const y = 20 - (x * x) / 150
            return (
              <g key={x} transform={`translate(${x} ${y})`}>
                <circle r="14" fill={HALDI} />
                <path d="M-8 4 H8 M0 4 V13" strokeWidth="4" />
              </g>
            )
          })}
        </g>
      ))}
    </g>
  ),
  camera: (
    <g {...line}>
      <circle cx="-30" cy="-54" r="32" fill={HALDI} />
      <circle cx="36" cy="-46" r="25" fill={MALAI} />
      <circle cx="-30" cy="-54" r="9" fill={SINDOOR} />
      <circle cx="36" cy="-46" r="7" fill={SINDOOR} />
      <rect x="-66" y="-22" width="116" height="66" rx="10" fill={SINDOOR} />
      <path d="M50 0 L84 -18 V40 L50 24 Z" fill={MALAI} />
      <circle cx="-34" cy="11" r="13" fill={HALDI} />
      <path d="M-8 44 L-44 90 M-8 44 V92 M-8 44 L28 90" strokeWidth="8" />
    </g>
  ),
  brush: (
    <g {...line}>
      <path
        d="M-66 20 Q-10 -46 48 14 L84 -14 L78 20 L84 54 L48 28 Q-10 84 -66 20 Z"
        fill={MALAI}
        stroke={MOR}
      />
      <path
        d="M-22 -6 Q-8 20 -22 44 M2 -12 Q16 20 2 48 M26 -2 Q36 20 26 40"
        fill="none"
        stroke={RANI}
      />
      <circle cx="-42" cy="14" r="5" fill={INK} strokeWidth="1" />
      <path d="M-70 -78 L36 -52" stroke={HALDI} strokeWidth="13" />
      <path
        d="M34 -62 L62 -56 Q82 -48 90 -36 Q70 -34 58 -40 L32 -44 Z"
        fill={SINDOOR}
      />
    </g>
  ),
  radio: (
    <g {...line}>
      <path d="M-46 -44 V-74 H46 V-44" fill="none" strokeWidth="9" />
      <rect x="-82" y="-46" width="164" height="110" rx="12" fill={MALAI} />
      <rect x="-68" y="-34" width="136" height="20" fill={INK} />
      <path d="M-58 -24 H58" stroke={MALAI} strokeDasharray="1 11" />
      <path d="M12 -34 V-14" stroke={SINDOOR} />
      <circle cx="-34" cy="24" r="28" fill={SINDOOR} />
      <circle cx="-34" cy="24" r="13" fill={HALDI} />
      <circle cx="42" cy="24" r="21" fill={HALDI} />
      <path d="M42 24 L52 12" />
    </g>
  ),
}

function motifFor(category: string): keyof typeof MOTIFS {
  const c = category.toLowerCase()
  if (c.includes("robot")) return "robot"
  if (c.includes("literature")) return "book"
  if (c.includes("drama")) return "megaphone"
  if (c.includes("dance")) return "ghungroo"
  if (c.includes("film") || c.includes("media")) return "camera"
  if (c.includes("art")) return "brush"
  if (c.includes("music")) return "radio"
  return "computer"
}

/** Largest lettering, in % of poster width, that fits the title panel. */
function fitTitle(title: string): number {
  const words = title.split(" ")
  let size = Math.min(20, 128 / Math.max(...words.map((w) => w.length)))
  for (; size > 6; size *= 0.95) {
    const perLine = 84 / (size * 0.62)
    let lines = 1
    let used = 0
    for (const { length } of words) {
      if (used && used + 1 + length > perLine) {
        lines++
        used = length
      } else used += (used ? 1 : 0) + length
    }
    if (lines * size <= 28) break
  }
  return size
}

interface EventPosterProps {
  index: number
  title: string
  category: string
  footer: string
  src: string
  eager?: boolean
}

/**
 * Shows the event's own poster image when the file exists. Until then, paints
 * a matching film poster from the event's title and club.
 */
export function EventPoster({
  index,
  title,
  category,
  footer,
  src,
  eager,
}: EventPosterProps) {
  const [loaded, setLoaded] = useState(false)
  const [ground, second, ink, shade, border, dots] =
    PALETTES[index % PALETTES.length]
  const pattern = index % 3
  const size = fitTitle(title)

  return (
    <span
      className="@container relative block h-full w-full overflow-hidden"
      style={{ background: ground }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        {pattern === 0 &&
          Array.from({ length: 18 }, (_, i) => (
            <path
              key={i}
              d="M150 150 L110 -330 L190 -330 Z"
              fill={second}
              transform={`rotate(${i * 20} 150 150)`}
            />
          ))}
        {pattern === 1 &&
          [300, 250, 200, 150, 100].map((r, i) => (
            <circle
              key={r}
              cx="150"
              cy="150"
              r={r}
              fill={i % 2 ? ground : second}
            />
          ))}
        {pattern === 2 &&
          Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d="M0 -25 L25 0 L0 25 L-25 0 Z"
              fill={second}
              transform={`translate(${(i % 6) * 60} ${Math.floor(i / 6) * 50})`}
            />
          ))}
        <circle cx="150" cy="150" r="94" fill={border} />
        <circle cx="150" cy="150" r="86" fill={dots} />
        <circle
          cx="150"
          cy="150"
          r="78"
          fill={index % 2 ? "#e8776b" : "#8fc7b5"}
        />
        <g transform="translate(150 150) scale(0.7)">
          {MOTIFS[motifFor(category)]}
        </g>
        <rect
          x="8"
          y="8"
          width="284"
          height="384"
          fill="none"
          stroke={border}
          strokeWidth="16"
        />
        <rect
          x="8"
          y="8"
          width="284"
          height="384"
          fill="none"
          stroke={dots}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="0 14.52"
        />
      </svg>
      <span
        className="signpaint absolute inset-x-[8%] top-[62%] flex h-[24%] items-center justify-center text-center leading-[1]"
        style={
          {
            fontSize: `${size}cqw`,
            "--sign-ink": ink,
            "--sign-shade": shade,
          } as React.CSSProperties
        }
      >
        {title}
      </span>
      <span
        className="absolute inset-x-[8%] bottom-[6.5%] truncate py-[1cqw] text-center font-sans font-bold"
        style={{ fontSize: "5cqw", background: border, color: dots }}
      >
        {footer}
      </span>
      <img
        src={src}
        alt=""
        draggable={false}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(false)}
        className={`absolute inset-0 h-full w-full object-cover ${loaded ? "" : "invisible"}`}
      />
    </span>
  )
}
