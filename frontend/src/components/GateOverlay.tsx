import { useEffect, useRef } from "react"
import { ArrowRight, Volume2, VolumeX } from "lucide-react"
// import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { GatePhase } from "@/components/SanctuaryCanvas"
import { Link } from "react-router-dom"

interface GateOverlayProps {
  gatePhase: GatePhase
  isVideoReady: boolean
  isMuted: boolean
  onEnter: (withSound: boolean) => void
  onToggleSound: () => void
}

export function GateOverlay({
  gatePhase,
  // isVideoReady,
  isMuted,
  onEnter,
  onToggleSound,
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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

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
      className={`fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 ${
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
          isOpening ? "-translate-x-full" : "translate-x-0"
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
            className="h-full w-full object-cover object-left select-none"
          />
        </div>
      </div>

      <div
        className={`h-full w-1/2 overflow-hidden transition-transform delay-[80ms] duration-[1850ms] ease-[cubic-bezier(0.65,0,0.35,1)] will-change-transform ${
          isOpening ? "translate-x-full" : "translate-x-0"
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
            className="h-full w-full object-cover object-right select-none"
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

      {/* Top Bar */}
      <header
        className={`relative z-10 flex flex-wrap items-center justify-between gap-4 transition-opacity duration-700 ${
          isOpening ? "opacity-0" : "opacity-100"
        }`}
      >
        {/* <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className="border-amber-300/35 bg-[#140e09]/65 px-3 py-1 text-[10px] tracking-[0.24em] text-amber-600 uppercase backdrop-blur-md"
          >
            IIIT Bhagalpur
          </Badge>
          <span className="hidden text-[11px] tracking-[0.26em] text-stone-300/80 uppercase sm:inline">
            Annual Techno-Cultural Fest · 2027
          </span>
        </div> */}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggleSound}
          className="border border-amber-200/15 bg-[#140e09]/60 text-[11px] tracking-[0.18em] text-stone-200 uppercase backdrop-blur-md hover:border-amber-300/45 hover:bg-[#140e09]/80 hover:text-amber-100"
        >
          {isMuted ? (
            <>
              <VolumeX className="size-3.5 text-stone-400" />
              Audio Off
            </>
          ) : (
            <>
              <Volume2 className="size-3.5 text-amber-300" />
              Audio On
            </>
          )}
        </Button>
      </header>

      {/* Bottom Threshold CTA */}
      <main
        className={`relative z-10 mx-auto mb-2 flex max-w-xl flex-col items-center text-center transition-all duration-700 md:mb-6 ${
          isOpening ? "scale-[1.03] opacity-0" : "opacity-100"
        }`}
      >
        <div>
          {/* <p className="text-[10px] tracking-[0.34em] text-amber-600/85 uppercase">
            Step Through The Haveli Threshold
          </p> */}

          <h1 className="mt-2 font-heading text-4xl font-bold tracking-[0.14em] uppercase sm:text-5xl">
            <span className="bg-linear-to-b from-amber-400 via-amber-600 to-amber-900 bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(245,158,11,0.3)]">
              EN<span className="font-kashi font-bold">युग</span>MA
            </span>
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              size="lg"
              disabled={isOpening}
              onClick={() => onEnter(true)}
              className="group h-11 border border-amber-300/60 bg-linear-to-r from-amber-400 via-amber-600 to-amber-900 px-6 text-xs font-semibold tracking-[0.2em] text-stone-950 uppercase shadow-[0_0_32px_rgba(245,158,11,0.32)] transition-all hover:brightness-105"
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
              className="h-11 border-white/20 bg-black/40 px-5 text-xs tracking-[0.18em] text-stone-100 uppercase hover:border-amber-200/45 hover:bg-black/65 hover:text-amber-100"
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