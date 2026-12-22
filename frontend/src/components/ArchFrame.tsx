import { useId, type ReactNode } from "react"
import { multifoil } from "@/lib/arch"

const W = 300
const H = 400

/** Same scalloped curve as the corridor arches, fitted to a 3:4 box. */
const outline = (() => {
  const pts = multifoil(126, 268, 376, 9)
  const path = pts.map(
    ([x, y]) => `L${(W / 2 + x).toFixed(1)} ${(H - y).toFixed(1)}`
  )
  return `M24 ${H - 22} ${path.join(" ")} L${W - 24} ${H - 22} Z`
})()

interface ArchFrameProps {
  children: ReactNode
  /** Colour of the wall around the opening */
  wall: string
  className?: string
}

/** A jharokha window: whatever is inside shows through a scalloped arch. */
export function ArchFrame({ children, wall, className = "" }: ArchFrameProps) {
  const id = useId()
  const cx = [38, W - 38]
  return (
    <div
      className={`relative aspect-[3/4] overflow-hidden bg-ochre ${className}`}
    >
      <div className="absolute inset-0">{children}</div>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${W} ${H}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <mask id={id}>
          <rect width={W} height={H} fill="#fff" />
          <path d={outline} fill="#000" />
        </mask>
        <rect width={W} height={H} fill={wall} mask={`url(#${id})`} />
        <path d={outline} fill="none" stroke="#35090f" strokeWidth="13" />
        <path d={outline} fill="none" stroke="#f2b021" strokeWidth="8" />
        <path d={outline} fill="none" stroke="#f9e9c0" strokeWidth="2" />
        {cx.map((x) => (
          <g key={x} transform={`translate(${x} 38)`}>
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse
                key={i}
                cy="-12"
                rx="5.5"
                ry="11"
                fill="#f9e9c0"
                transform={`rotate(${i * 45})`}
              />
            ))}
            <circle r="6.5" fill="#f2b021" />
          </g>
        ))}
      </svg>
    </div>
  )
}
