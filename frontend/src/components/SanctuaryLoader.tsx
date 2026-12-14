import { useEffect, useRef, useState } from "react"

interface SanctuaryPreloaderProps {
  /** Loading progress between 0 and 100 */
  progress: number
  /** Callback when the preloader has finished its exit animation */
  onComplete?: () => void
  /** Optional current loading task label */
  statusLabel?: string
}

export function SanctuaryPreloader({
  progress,
  onComplete,
  statusLabel = "Entering Sanctuary",
}: SanctuaryPreloaderProps) {
  const [isVisible, setIsVisible] = useState(true)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  const clampedProgress = Math.max(0, Math.min(100, Math.floor(progress)))
  const isExiting = clampedProgress >= 100

  useEffect(() => {
    if (!isExiting) return
    const timer = window.setTimeout(() => {
      setIsVisible(false)
      onCompleteRef.current?.()
    }, 950)
    return () => window.clearTimeout(timer)
  }, [isExiting])

  if (!isVisible) return null

  const formattedProgress = String(clampedProgress).padStart(3, "0")

  return (
    <div
      aria-live="polite"
      aria-busy={!isExiting}
      className={`fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#16120e] px-6 py-6 transition-all duration-[900ms] ease-[cubic-bezier(0.25,1,0.5,1)] sm:px-10 sm:py-8 ${
        isExiting
          ? "pointer-events-none scale-[1.02] opacity-0 blur-sm"
          : "pointer-events-auto opacity-100"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[#16120e] mix-blend-multiply" />

      <div
        className="pointer-events-none absolute inset-0 scale-105 bg-cover bg-center opacity-[0.16] mix-blend-screen transition-transform duration-[12000ms] ease-out"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 48%, rgba(213,171,114,0.22) 0%, rgba(14,9,6,0.55) 70%, #0e0906 100%)",
        }}
      />

      <div className="pointer-events-none absolute inset-0 animate-pulse bg-[radial-gradient(ellipse_at_center,rgba(213,171,114,0.06)_0%,transparent_68%)] duration-[6000ms]" />

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between font-mono text-[10px] tracking-[0.24em] text-[#c9b491]/50 uppercase">
        <span className="font-heading tracking-[0.28em] text-[#d6b783]/80">
          ENयुगMA
        </span>
        <span className="hidden sm:inline">IIIT BHAGALPUR · 2027</span>
      </header>

      <main className="relative z-10 my-auto flex flex-col items-center justify-center text-center">
        <div className="relative inline-flex items-baseline">
          <span
            className="font-serif text-[clamp(6rem,21vw,16.5rem)] leading-[0.82] font-light tracking-[-0.04em] text-[#d8c39e] drop-shadow-[0_4px_32px_rgba(18,12,8,0.4)] transition-all duration-300"
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {formattedProgress}
          </span>

          <div className="absolute bottom-[10%] left-[calc(100%+0.5rem)] hidden max-w-[140px] text-left font-sans text-[10px] leading-[1.4] tracking-[0.06em] text-[#9c8a6f]/80 md:block">
            <p className="font-medium text-[#c9b491]/90">{statusLabel}</p>
            <p className="mt-0.5 text-[#7c6a51]">Techno-Cultural Sanctuary</p>
          </div>
        </div>

        <div className="mt-4 h-[1px] w-24 overflow-hidden rounded-full bg-[#c9b491]/15">
          <div
            className="h-full rounded-full bg-[#d6b783]/70 transition-all duration-300 ease-out"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>

        <p className="mt-2.5 font-mono text-[10px] tracking-[0.16em] text-[#9c8a6f]/70 uppercase sm:hidden">
          {statusLabel}
        </p>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-4xl text-center font-sans text-[9px] leading-relaxed tracking-[0.18em] text-[#7c6a51]/60 uppercase">
        <p>Annual Exhibition · Built for High-Performance & Immersive Display</p>
      </footer>
    </div>
  )
}