import { useEffect, useRef } from "react"
import { ChevronDown, DoorClosed, Volume2, VolumeX } from "lucide-react"
import { FEST_DETAILS } from "@/data/exhibition"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

interface AlleyIntroTextsProps {
  visible: boolean
  scrollProgress: number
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

    window.addEventListener("pointermove", onWindowPointerMove, { passive: true })
    window.addEventListener("pointerleave", onWindowPointerLeave)
    return () => {
      window.removeEventListener("pointermove", onWindowPointerMove)
      window.removeEventListener("pointerleave", onWindowPointerLeave)
    }
  }, [active, radius])

  const words = text.split(" ")
  let charIndex = 0

  return (
    <span ref={containerRef} className={`inline-block ${className}`} aria-label={text}>
      {words.map((word, wordIdx) => {
        const letters = Array.from(word)
        const spaceIdx = charIndex + letters.length
        const wordEl = (
          <span key={`w-${wordIdx}`} className="inline-block whitespace-nowrap">
            {letters.map((char) => {
              const idx = charIndex++
              return (
                <span
                  key={`c-${idx}`}
                  ref={(node) => {
                    glyphRefs.current[idx] = node
                  }}
                  aria-hidden="true"
                  style={charStyle}
                  className={`inline-block will-change-transform ${charClassName}`}
                >
                  {char}
                </span>
              )
            })}
          </span>
        )

        if (wordIdx < words.length - 1) {
          charIndex = spaceIdx + 1
          return (
            <span key={`wg-${wordIdx}`}>
              {wordEl}
              <span
                ref={(node) => {
                  glyphRefs.current[spaceIdx] = node
                }}
                aria-hidden="true"
                className="inline-block whitespace-pre"
              >
                {" "}
              </span>
            </span>
          )
        }

        return wordEl
      })}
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
  isMuted,
  onToggleSound,
  onReturnToGate,
}: AlleyIntroTextsProps) {
  if (!visible) return null

  // Hidden at 0, fades in 0.05 -> 0.12, holds, fades out 0.24 -> 0.34
  const fadeIn = smoothstep(0.05, 0.12, scrollProgress)
  const fadeOut = 1 - smoothstep(0.24, 0.34, scrollProgress)
  const introOpacity = fadeIn * fadeOut
  const introDrift = Math.max(0, scrollProgress - 0.05) * 140
  const introScale = 0.96 + fadeIn * 0.04 - (1 - fadeOut) * 0.03
  const showIntro = introOpacity > 0.01

  return (
    <>
      {/* Persistent Top Utility Bar */}
      <header className="pointer-events-none font-unitext fixed inset-x-0 top-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-4 pt-4 sm:px-6 sm:pt-5 md:px-10 md:pt-7">
        <div className="pointer-events-auto flex items-center gap-3">
          <span className="font-heading text-[13px] font-semibold tracking-[0.26em] text-amber-300 uppercase">
            {FEST_DETAILS.name}
          </span>
          <Separator orientation="vertical" className="hidden h-3.5 bg-white/15 sm:block" />
          <span className="hidden text-[11px] font-medium tracking-[0.2em] text-stone-300/80 uppercase sm:inline">
            {FEST_DETAILS.institution}
          </span>
        </div>

        <nav aria-label="Exhibition controls" className="pointer-events-auto flex items-center gap-2">
          <Badge
            variant="outline"
            className="hidden h-8 rounded-full border-amber-200/20 bg-stone-950/55 px-3.5 text-[10px] font-medium tracking-[0.2em] text-amber-200/90 uppercase backdrop-blur-md md:inline-flex"
          >
            {FEST_DETAILS.edition}
          </Badge>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onToggleSound}
            aria-pressed={!isMuted}
            aria-label={isMuted ? "Unmute ambient sound" : "Mute ambient sound"}
            className="h-8 gap-2 rounded-full border border-white/12 bg-stone-950/55 px-3.5 text-[11px] font-medium tracking-[0.14em] text-stone-200 uppercase backdrop-blur-md transition-colors duration-200 hover:border-amber-200/35 hover:bg-stone-900/80 hover:text-white focus-visible:ring-1 focus-visible:ring-amber-300/70"
          >
            {isMuted ? (
              <VolumeX className="size-3.5 text-stone-400" />
            ) : (
              <Volume2 className="size-3.5 text-amber-300" />
            )}
            <span className="hidden sm:inline">{isMuted ? "Muted" : "Sound"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onReturnToGate}
            className="h-8 gap-2 rounded-full border border-white/12 bg-stone-950/55 px-3.5 text-[11px] font-medium tracking-[0.14em] text-stone-200 uppercase backdrop-blur-md transition-colors duration-200 hover:border-amber-200/35 hover:bg-stone-900/80 hover:text-white focus-visible:ring-1 focus-visible:ring-amber-300/70"
          >
            <DoorClosed className="size-3.5 text-amber-300/90" />
            <span className="hidden sm:inline">Gate</span>
          </Button>
        </nav>
      </header>

      {/* Centerpiece Sanctuary Title */}
      {showIntro && (
        <section
          aria-label={`${FEST_DETAILS.name} introduction`}
          style={{
            opacity: introOpacity,
            transform: `translate3d(0, ${-introDrift}px, 0) scale(${introScale})`,
          }}
          className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-4 text-center will-change-transform sm:px-6"
        >
          {/* Soft radial scrim to preserve contrast over variable 3D backgrounds */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(12,8,5,0.58)_0%,rgba(12,8,5,0.2)_45%,transparent_72%)]"
          />

          <div className="pointer-events-auto relative flex max-w-3xl flex-col items-center">
            {/* Level 1: Eyebrow metadata */}
            <div className="flex items-center gap-2.5 sm:gap-3.5">
              <span aria-hidden="true" className="hidden h-px w-6 bg-amber-300/45 sm:block sm:w-10" />
              <p className="font-unitext text-[10px] font-medium tracking-[0.2em] text-amber-300/90 uppercase sm:text-[11px] sm:tracking-[0.3em]">
                {FEST_DETAILS.institution} · Annual Techno-Cultural Fest
              </p>
              <span aria-hidden="true" className="hidden h-px w-6 bg-amber-300/45 sm:block sm:w-10" />
            </div>

            {/* Level 2: Display wordmark */}
            <h1 className="mt-4 cursor-default font-heading text-[clamp(2.6rem,11vw,6.25rem)] leading-[0.94] font-bold tracking-[0.12em] uppercase drop-shadow-[0_12px_36px_rgba(0,0,0,0.75)] sm:mt-5">
              <LiquidText
                active={showIntro}
                text={FEST_DETAILS.name}
                radius={105}
                strength={11}
                charClassName="bg-gradient-to-b from-amber-50 via-amber-300 to-amber-600 bg-clip-text text-transparent"
              />
            </h1>

            {/* Level 3: Editorial lead */}
            <p className="mt-4 max-w-xl font-unitext text-base leading-snug font-normal tracking-[0.01em] text-stone-100 sm:mt-5 sm:text-2xl">
              {FEST_DETAILS.tagline}
            </p>

            {/* Level 4: Supporting copy */}
            {/* <p className="mt-3 max-w-[54ch] font-unitext text-sm leading-[1.65] font-normal text-stone-300/90 sm:text-[15px]">
              {FEST_DETAILS.summary}
            </p> */}

            {/* Level 5: Structured key metrics */}
            <dl className="mt-6 font-unitext inline-grid w-full max-w-md auto-cols-fr grid-flow-col divide-x divide-white/12 rounded-2xl border border-white/12 bg-stone-950/60 shadow-[0_20px_48px_rgba(0,0,0,0.55)] backdrop-blur-md sm:mt-9 sm:w-auto sm:max-w-none">
              {FEST_DETAILS.stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col-reverse items-center justify-center px-2.5 py-2.5 sm:px-7 sm:py-4"
                >
                  <dt className="mt-1 text-[9px] font-medium tracking-[0.14em] text-stone-400 uppercase sm:text-[10px] sm:tracking-[0.2em] sm:whitespace-nowrap">
                    {stat.label}
                  </dt>
                  <dd className="font-heading text-base leading-none font-semibold tracking-[0.02em] text-amber-200 tabular-nums sm:text-2xl">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Quiet directional cue */}
            <div className="mt-10 flex flex-col items-center gap-2 text-stone-300/80">
              <span className="text-[10px] font-medium tracking-[0.28em] uppercase">
                Scroll to enter the alley
              </span>
              <ChevronDown aria-hidden="true" className="size-4 text-amber-300/80" />
            </div>
          </div>
        </section>
      )}
    </>
  )
}