import { useEffect, useRef } from "react"
import { ChevronDown, DoorClosed, Volume2, VolumeX } from "lucide-react"
import { FEST_DETAILS } from "@/data/exhibition"
import { TopBar } from "@/components/TopBar"

interface AlleyIntroTextsProps {
  visible: boolean
  scrollProgress: number
  /** Clears the ticket out of the way while the visitor looks at a wall */
  lookingAway: boolean
  isMuted: boolean
  onToggleSound: () => void
  onReturnToGate: () => void
}

interface LiquidTextProps {
  text: string
  active?: boolean
  className?: string
  charClassName?: string
  charStyle?: React.CSSProperties
  radius?: number
  strength?: number
}

interface GlyphBody {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
}

function LiquidText({
  text,
  active = true,
  className = "",
  charClassName = "",
  charStyle,
  radius = 96,
  strength = 10,
}: LiquidTextProps) {
  const containerRef = useRef<HTMLSpanElement | null>(null)
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([])
  const bodiesRef = useRef<GlyphBody[]>([])
  const pointerRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    active: false,
  })

  useEffect(() => {
    bodiesRef.current = Array.from({ length: text.length }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vrot: 0,
    }))
  }, [text])

  useEffect(() => {
    if (!active) return
    if (
      window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)")
        .matches
    ) {
      return
    }

    let rafId = 0
    const maxOffset = Math.max(3, strength * 0.5)

    const step = () => {
      const pointer = pointerRef.current
      const bodies = bodiesRef.current
      const glyphs = glyphRefs.current

      pointer.vx *= 0.8
      pointer.vy *= 0.8

      for (let i = 0; i < glyphs.length; i++) {
        const el = glyphs[i]
        const body = bodies[i]
        if (!el || !body) continue

        if (pointer.active) {
          const rect = el.getBoundingClientRect()
          const restX = rect.left + rect.width * 0.5 - body.x
          const restY = rect.top + rect.height * 0.5 - body.y
          const dx = restX - pointer.x
          const dy = restY - pointer.y
          const dist = Math.hypot(dx, dy)

          if (dist < radius) {
            const falloff = 1 - dist / radius
            const wave = falloff * falloff
            const nx = dist > 0.001 ? dx / dist : Math.cos(i * 1.7)
            const ny = dist > 0.001 ? dy / dist : Math.sin(i * 1.7)

            const push = wave * strength * 0.055
            body.vx += nx * push + pointer.vx * wave * 0.03
            body.vy += ny * push + pointer.vy * wave * 0.03
            body.vrot += (nx * pointer.vy - ny * pointer.vx) * wave * 0.0007
          }
        }

        body.vx += -body.x * 0.14
        body.vy += -body.y * 0.14
        body.vrot += -body.rot * 0.16

        body.vx *= 0.76
        body.vy *= 0.76
        body.vrot *= 0.74

        body.x += body.vx
        body.y += body.vy
        body.rot = Math.max(-2, Math.min(2, body.rot + body.vrot))

        const disp = Math.hypot(body.x, body.y)
        if (disp > maxOffset) {
          const scale = maxOffset / disp
          body.x *= scale
          body.y *= scale
        }

        if (disp > 0.03 || Math.abs(body.rot) > 0.02) {
          el.style.transform = `translate3d(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px, 0) rotate(${body.rot.toFixed(2)}deg)`
        } else if (el.style.transform !== "") {
          body.x = 0
          body.y = 0
          body.rot = 0
          el.style.transform = ""
        }
      }

      rafId = window.requestAnimationFrame(step)
    }

    rafId = window.requestAnimationFrame(step)
    return () => window.cancelAnimationFrame(rafId)
  }, [active, radius, strength])

  useEffect(() => {
    if (!active) return

    const onWindowPointerMove = (e: globalThis.PointerEvent) => {
      const container = containerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      const near =
        e.clientX >= rect.left - radius &&
        e.clientX <= rect.right + radius &&
        e.clientY >= rect.top - radius &&
        e.clientY <= rect.bottom + radius

      if (near) {
        const prev = pointerRef.current
        if (prev.active) {
          prev.vx = Math.max(-14, Math.min(14, e.clientX - prev.x))
          prev.vy = Math.max(-14, Math.min(14, e.clientY - prev.y))
        }
        prev.x = e.clientX
        prev.y = e.clientY
        prev.active = true
      } else {
        pointerRef.current.active = false
      }
    }

    const onWindowPointerLeave = () => {
      pointerRef.current.active = false
    }

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    })
    window.addEventListener("pointerleave", onWindowPointerLeave)
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove)
      window.removeEventListener("pointerleave", onWindowPointerLeave)
    }
  }, [active, radius])

  // Each word with the index of its first letter; the space after it is a glyph
  const words = text.split(" ").map((word, i, all) => ({
    letters: Array.from(word),
    start: all.slice(0, i).reduce((n, w) => n + Array.from(w).length + 1, 0),
    isLast: i === all.length - 1,
  }))

  const glyph = (char: string, idx: number, className: string) => (
    <span
      key={idx}
      ref={(node) => {
        glyphRefs.current[idx] = node
      }}
      aria-hidden="true"
      style={charStyle}
      className={className}
    >
      {char}
    </span>
  )

  return (
    <span
      ref={containerRef}
      role="img"
      className={`inline-block ${className}`}
      aria-label={text}
    >
      {words.map(({ letters, start, isLast }) => (
        <span key={start}>
          <span className="inline-block whitespace-nowrap">
            {letters.map((char, i) =>
              glyph(
                char,
                start + i,
                `inline-block will-change-transform ${charClassName}`
              )
            )}
          </span>
          {!isLast &&
            glyph(" ", start + letters.length, "inline whitespace-pre-wrap")}
        </span>
      ))}
    </span>
  )
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

export function AlleyIntroTexts({
  visible,
  scrollProgress,
  lookingAway,
  isMuted,
  onToggleSound,
  onReturnToGate,
}: AlleyIntroTextsProps) {
  if (!visible) return null

  // Hidden at 0, fades in 0.05 -> 0.12, holds, fades out 0.19 -> 0.26
  const fadeIn = smoothstep(0.05, 0.12, scrollProgress)
  const fadeOut = 1 - smoothstep(0.19, 0.26, scrollProgress)
  const introOpacity = fadeIn * fadeOut
  const introDrift = Math.max(0, scrollProgress - 0.05) * 140
  const introScale = 0.96 + fadeIn * 0.04 - (1 - fadeOut) * 0.03
  const showIntro = introOpacity > 0.01

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-20">
        <TopBar
          navLabel="Corridor controls"
          items={[
            {
              label: isMuted ? "Sound off" : "Sound on",
              ariaLabel: isMuted ? "Turn sound on" : "Turn sound off",
              pressed: !isMuted,
              onClick: onToggleSound,
              iconOnly: true,
              icon: isMuted ? (
                <VolumeX aria-hidden="true" className="size-4" />
              ) : (
                <Volume2 aria-hidden="true" className="size-4" />
              ),
            },
            {
              label: "Gate",
              onClick: onReturnToGate,
              icon: <DoorClosed aria-hidden="true" className="size-4" />,
            },
          ]}
        />
      </div>

      {showIntro && (
        <section
          aria-label={`About ${FEST_DETAILS.name}`}
          style={{
            opacity: introOpacity,
            transform: `translate3d(0, ${-introDrift}px, 0) scale(${introScale})`,
          }}
          className="pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center px-4 pt-16 text-center will-change-transform sm:px-6"
        >
          <div
            className={`flex w-full flex-col items-center transition-opacity duration-300 ${
              lookingAway ? "opacity-0" : ""
            }`}
          >
            <h1>
              <img
                className="h-auto w-[min(84vw,34rem)] drop-shadow-[0_8px_0_rgba(53,9,15,0.6)]"
                src="/assets/enyugma-title.svg"
                alt={FEST_DETAILS.name}
              />
            </h1>

            {/* Cinema ticket */}
            <div className="mt-6 w-full max-w-xl text-katha-deep drop-shadow-[0_6px_0_rgba(53,9,15,0.75)] sm:mt-8">
              <p className="bg-rani px-4 pt-3 pb-2 font-heading text-lg leading-tight text-malai sm:text-2xl">
                <LiquidText text={FEST_DETAILS.tagline} active={showIntro} />
              </p>
              <dl className="ticket-row grid grid-cols-3 bg-malai">
                {FEST_DETAILS.stats.map((stat, i) => (
                  <div
                    key={stat.label}
                    className={`flex flex-col-reverse items-center justify-end px-2 pt-4 pb-3 sm:px-5 ${
                      i > 0 ? "border-l-2 border-dashed border-katha/45" : ""
                    }`}
                  >
                    <dt className="text-sm leading-tight sm:text-base">
                      {stat.label}
                    </dt>
                    <dd className="font-heading text-3xl leading-tight text-sindoor sm:text-5xl">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mt-8 flex items-center gap-2 rounded-[4px] bg-katha-deep px-4 pt-2 pb-1 font-heading text-lg text-malai">
              Scroll to walk in
              <ChevronDown
                aria-hidden="true"
                className="mb-1 size-5 text-haldi"
              />
            </p>
          </div>
        </section>
      )}
    </>
  )
}
