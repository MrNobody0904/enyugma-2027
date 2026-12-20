import { useEffect, useRef } from "react"
import { ArrowRight, Volume2, VolumeX } from "lucide-react"
// import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { GatePhase } from "@/components/SanctuaryCanvas"

interface GateOverlayProps {
  gatePhase: GatePhase
  isVideoReady: boolean
  isMuted: boolean
  onEnter: (withSound: boolean) => void
  onToggleSound: () => void
  onOpenEvents: () => void
  onOpenTeam: () => void
}

export function GateOverlay({
  gatePhase,
  // isVideoReady,
  isMuted,
  onEnter,
  onToggleSound,
  onOpenEvents,
  onOpenTeam,
}: GateOverlayProps) {
  const leftFoliageRef = useRef<HTMLDivElement | null>(null)
  const rightFoliageRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (gatePhase !== "closed") return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault()
        onEnter(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [gatePhase, onEnter])

  useEffect(() => {
    if (gatePhase === "entered") return
    if (
      window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)")
        .matches
    ) {
      return
    }

    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0, vx: 0, vy: 0 }
    let rafId = 0

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2
    }

    const step = () => {
      const prevX = pointer.smoothX
      const prevY = pointer.smoothY
      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.05
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.05
      pointer.vx = pointer.smoothX - prevX
      pointer.vy = pointer.smoothY - prevY

      const shiftX = -pointer.smoothX * 14
      const shiftY = -pointer.smoothY * 10
      const bendY = pointer.smoothX * 1.4 + pointer.vx * 18
      const bendX = pointer.smoothY * 0.9 + pointer.vy * 12

      if (leftFoliageRef.current) {
        leftFoliageRef.current.style.transform = `translate3d(${shiftX.toFixed(2)}px, ${shiftY.toFixed(2)}px, 0) skew(${bendY.toFixed(2)}deg, ${bendX.toFixed(2)}deg) scale(1.06)`
      }
      if (rightFoliageRef.current) {
        rightFoliageRef.current.style.transform = `translate3d(${(shiftX * 0.92).toFixed(2)}px, ${(shiftY * 0.92).toFixed(2)}px, 0) skew(${(-bendY).toFixed(2)}deg, ${(bendX * 0.9).toFixed(2)}deg) scale(1.06)`
      }

      rafId = window.requestAnimationFrame(step)
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true })
    rafId = window.requestAnimationFrame(step)
    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.cancelAnimationFrame(rafId)
    }
  }, [gatePhase])

  if (gatePhase === "entered") return null

  const isOpening = gatePhase === "opening"

  return (
    <div
      className={`fixed inset-0 z-20 flex h-[100svh] flex-col justify-between ${
        isOpening ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Split Side Foliage Arch — holds until doors finish swinging open (1930ms), then parts */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex overflow-hidden"
      >
        <div
          className={`h-full w-1/2 overflow-hidden transition-transform delay-[80ms] duration-[1850ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform ${
            isOpening ? "-translate-x-full" : "-translate-x-[28%] sm:translate-x-0"
          }`}
        >
          <div
            ref={leftFoliageRef}
            className="h-full w-full origin-left will-change-transform"
          >
            <img
              src="/assets/arch-left.webp"
              alt=""
              draggable={false}
              className="h-full w-full object-cover object-right select-none sm:object-left"
            />
          </div>
        </div>

        <div
          className={`h-full w-1/2 overflow-hidden transition-transform delay-[80ms] duration-[1850ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform ${
            isOpening ? "translate-x-full" : "translate-x-[28%] sm:translate-x-0"
          }`}
        >
          <div
            ref={rightFoliageRef}
            className="h-full w-full origin-right will-change-transform"
          >
            <img
              src="/assets/arch-right.webp"
              alt=""
              draggable={false}
              className="h-full w-full object-cover object-left select-none sm:object-right"
            />
          </div>
        </div>
      </div>

      {/* Warm edge vignette keeping the carved Indian doors unobstructed */}
      <div
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,transparent_28%,rgba(14,9,6,0.78)_92%)] transition-opacity delay-[80ms] duration-[1850ms] ${
          isOpening ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Small Top Navbar */}
      <header
        className={`relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 pt-5 pb-1 transition-opacity duration-700 sm:px-6 ${
          isOpening ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-block truncate font-heading text-xs leading-normal font-semibold tracking-[0.22em] text-amber-300 uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] sm:text-[13px]">
            EN<span className="font-kashi relative align-baseline font-bold">युग</span>MA
          </span>
          <span className="hidden h-3 w-px bg-amber-200/30 sm:inline-block" />
          <span className="hidden text-[10px] leading-none tracking-[0.22em] text-stone-200/80 uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] md:inline">
            IIIT Bhagalpur · 2027
          </span>
        </div>

        <nav
          aria-label="Gate navigation"
          className="flex shrink-0 items-center gap-6 sm:gap-8"
        >
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={isMuted ? "Turn audio on" : "Turn audio off"}
            aria-pressed={!isMuted}
            className="group relative flex cursor-pointer items-center gap-1.5 py-1 leading-none font-extrabold tracking-[0.2em] text-amber-200 uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] transition-colors hover:text-amber-600"
          >
            {isMuted ? (
              <>
                <VolumeX className="size-4.5 text-lg text-amber-200 transition-colors group-hover:text-amber-600" />
                <span className="hidden sm:inline">Audio Off</span>
              </>
            ) : (
              <>
                <Volume2 className="size-3.5 text-amber-200 group-hover:text-amber-600" />
                <span className="hidden sm:inline">Audio On</span>
              </>
            )}
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-amber-600 transition-transform duration-300 ease-out group-hover:scale-x-100"
            />
          </button>

          <button
            type="button"
            onClick={onOpenTeam}
            className="group relative flex cursor-pointer items-center py-1 text-lg leading-none font-extrabold tracking-[0.2em] text-amber-200 uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] transition-colors hover:text-amber-600"
          >
            Team
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-amber-600 transition-transform duration-300 ease-out group-hover:scale-x-100"
            />
          </button>

          <button
            type="button"
            onClick={onOpenEvents}
            className="group relative flex cursor-pointer items-center py-1 text-lg leading-none font-extrabold tracking-[0.2em] text-amber-200 uppercase drop-shadow-[0_1px_8px_rgba(0,0,0,0.7)] transition-colors hover:text-amber-600"
          >
            Events
            <span
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-amber-600 transition-transform duration-300 ease-out group-hover:scale-x-100"
            />
          </button>
        </nav>
      </header>

      {/* Bottom Threshold CTA */}
      <main
        className={`relative z-10 mx-auto mb-3 flex w-full max-w-xl flex-col items-center px-2 text-center transition-all duration-700 sm:mb-4 md:mb-6 ${
          isOpening ? "scale-[1.03] opacity-0" : "opacity-100"
        }`}
      >
        <div className="w-full">
          {/* <p className="text-[10px] tracking-[0.34em] text-amber-600/85 uppercase">
            Step Through The Haveli Threshold
          </p> */}

          <h1 className="mt-2 font-heading text-3xl font-bold tracking-[0.14em] uppercase sm:text-5xl">
            <span className="bg-linear-to-b from-amber-400 via-amber-600 to-amber-900 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(245,158,11,0.3)]">
              EN<span className="font-kashi font-bold">युग</span>MA
            </span>
          </h1>

          <div className="mt-4 flex flex-col items-stretch justify-center gap-2.5 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Button
              type="button"
              size="lg"
              disabled={isOpening}
              onClick={() => onEnter(true)}
              className="group h-11 w-full border border-amber-300/60 bg-linear-to-r from-amber-400 via-amber-600 to-amber-900 px-6 text-xs font-semibold tracking-[0.2em] text-stone-950 uppercase shadow-[0_0_32px_rgba(245,158,11,0.32)] transition-all hover:brightness-105 sm:w-auto"
            >
              Open the Doors
              <ArrowRight className="ml-1.5 size-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Button>

            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={isOpening}
              onClick={() => onEnter(false)}
              className="h-11 w-full border-white/20 bg-black/40 px-5 text-xs tracking-[0.18em] text-stone-100 uppercase hover:border-amber-200/45 hover:bg-black/65 hover:text-amber-100 sm:w-auto"
            >
              Enter Muted
            </Button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2.5 text-[10px] tracking-[0.22em] text-stone-400 uppercase">
            {/* <span
              className={`inline-block size-1.5 rounded-full ${
                isVideoReady
                  ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  : "animate-pulse bg-amber-300"
              }`}
            /> */}
            {/* <span>
              {isVideoReady
                ? "Veranda & Film Stream Ready"
                : "Warming Courtyard Reel…"}
            </span> */}
            <span className="hidden text-stone-600 sm:inline">·</span>
            <span className="hidden sm:inline">Press Enter</span>
          </div>
        </div>
      </main>
    </div>
  )
}
