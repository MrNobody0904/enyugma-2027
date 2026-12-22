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
  statusLabel = "Opening the haveli",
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

  // Count up in Devanagari numerals
  const formattedProgress = String(clampedProgress)
    .padStart(3, "0")
    .replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)])

  return (
    <div
      role="progressbar"
      aria-label="Loading Enyugma"
      aria-valuenow={clampedProgress}
      aria-valuetext={statusLabel}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[repeating-conic-gradient(from_0deg_at_50%_50%,#eda71f_0_6deg,#e2951a_6deg_12deg)] px-6 text-center transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${
        isExiting
          ? "pointer-events-none scale-[1.04] opacity-0"
          : "pointer-events-auto opacity-100"
      }`}
    >
      <span
        className="signpaint text-[clamp(6rem,21vw,16.5rem)] leading-none"
        style={
          {
            "--sign-ink": "#c8321f",
            "--sign-shade": "#35090f",
          } as React.CSSProperties
        }
      >
        {formattedProgress}
      </span>

      {/* The snake chain is painted in as the site loads */}
      <div className="mt-4 h-8 w-[min(80vw,30rem)] border-2 border-katha-deep bg-malai">
        <div
          className="manjusha-strip h-full transition-[width] duration-300 ease-out"
          style={{ width: `${clampedProgress}%`, height: "100%" }}
        />
      </div>

      <p className="mt-5 font-heading text-2xl text-katha-deep">
        {statusLabel}
      </p>
    </div>
  )
}
