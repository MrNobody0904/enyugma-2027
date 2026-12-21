import { useEffect, useRef, useState } from "react"

export interface FramedEventPoster {
  id: string
  /** Large left display marker, e.g. "DAY 1", "TBD", or "18:00" */
  displayMark?: string
  /** Short label on the bottom ruler tick (e.g. "TBD" or "10:00") */
  tickLabel?: string
  title: string
  /** Up to 3 concise metadata lines under the title */
  meta: [string, string?, string?]
  prizePool: string
  duration: string
  description: string
  posterUrl: string
  frameTone?: "gold" | "walnut" | "bronze"
  onSelect?: () => void
}

interface EventPosterCarouselProps {
  events: FramedEventPoster[]
  initialIndex?: number
  onActiveChange?: (event: FramedEventPoster, index: number) => void
  onReturnToGate?: () => void
}

const FRAME_STYLES: Record<
  NonNullable<FramedEventPoster["frameTone"]>,
  string
> = {
  gold: "border-[#b59763] bg-[#2a2114] shadow-[inset_0_0_0_2px_#6e5630,0_18px_36px_rgba(0,0,0,0.72)]",
  walnut:
    "border-[#5e3422] bg-[#1e110b] shadow-[inset_0_0_0_2px_#331a10,0_18px_36px_rgba(0,0,0,0.72)]",
  bronze:
    "border-[#7c5d3b] bg-[#21170e] shadow-[inset_0_0_0_2px_#422f1c,0_18px_36px_rgba(0,0,0,0.72)]",
}

const DEFAULT_TONES: NonNullable<FramedEventPoster["frameTone"]>[] = [
  "gold",
  "walnut",
  "bronze",
]

function padCounter(n: number): string {
  return String(n).padStart(4, "0")
}

function isTbd(value?: string): boolean {
  if (!value) return true
  const v = value.trim().toUpperCase()
  return v === "" || v === "TBD" || v === "TBA" || v.includes("TBD")
}

// function getScheduleText(item: FramedEventPoster): string {
//   const markTbd = isTbd(item.displayMark)
//   const tickTbd = isTbd(item.tickLabel)
//   if (markTbd && tickTbd) return "TBD"
//   if (!markTbd && !tickTbd) return `${item.displayMark} · ${item.tickLabel}`
//   return markTbd ? item.tickLabel! : item.displayMark!
// }

export function EventPosterCarousel({
  events,
  initialIndex = 0,
  onActiveChange,
  onReturnToGate,
}: EventPosterCarouselProps) {
  const count = events.length
  const clampedInitial =
    count > 0 ? Math.max(0, Math.min(count - 1, initialIndex)) : 0
  const [activeIndex, setActiveIndex] = useState(clampedInitial)
  const [showDetails, setShowDetails] = useState(false)
  const [isCompact, setIsCompact] = useState(false)

  const dragStartXRef = useRef<number | null>(null)
  const draggedRef = useRef(false)
  const wheelAccumRef = useRef(0)
  const wheelLockUntilRef = useRef(0)

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px)")
    const sync = () => setIsCompact(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  if (count === 0) return null

  const safeIndex = Math.min(activeIndex, count - 1)
  const current = events[safeIndex]
  // const currentDisplayMark = isTbd(current.displayMark)
  //   ? "TBD"
  //   : current.displayMark!
  // const currentSchedule = getScheduleText(current)

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(count - 1, next))
    if (clamped === safeIndex) return
    setShowDetails(false)
    setActiveIndex(clamped)
    onActiveChange?.(events[clamped], clamped)
  }

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    const dominant = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (Math.abs(dominant) < 2) return

    const now = performance.now()
    if (now < wheelLockUntilRef.current) return

    wheelAccumRef.current += dominant
    if (Math.abs(wheelAccumRef.current) < 38) return

    const dir = wheelAccumRef.current > 0 ? 1 : -1
    wheelAccumRef.current = 0
    wheelLockUntilRef.current = now + 260
    goTo(safeIndex + dir)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault()
      goTo(safeIndex + 1)
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault()
      goTo(safeIndex - 1)
    } else if (e.key === "Escape") {
      if (showDetails) {
        setShowDetails(false)
      } else {
        onReturnToGate?.()
      }
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setShowDetails((prev) => !prev)
      current.onSelect?.()
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartXRef.current = e.clientX
    draggedRef.current = false
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return
    if (Math.abs(e.clientX - dragStartXRef.current) > 10) {
      draggedRef.current = true
    }
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return
    const dx = e.clientX - dragStartXRef.current
    dragStartXRef.current = null
    if (Math.abs(dx) < 36) return
    goTo(dx < 0 ? safeIndex + 1 : safeIndex - 1)
  }

  const spreadPx = isCompact ? 175 : 235
  const stackStepPx = isCompact ? 38 : 58

  return (
    <section
      tabIndex={0}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      aria-roledescription="carousel"
      aria-label="Event poster gallery"
      className="relative flex h-[100svh] max-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#050403] px-3 py-2.5 text-[#e7dcc1] outline-none select-none focus-visible:ring-1 focus-visible:ring-[#c9ad74]/50 sm:px-10 sm:py-6"
    >
      {/* Top Editorial Header */}
      <header className="relative z-10 mx-auto flex min-h-[76px] w-full max-w-6xl shrink-0 items-start justify-between gap-2 overflow-hidden sm:h-[96px] sm:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:gap-8">
          <div className="shrink-0 font-serif text-[clamp(2rem,6.5vw,5.25rem)] leading-[0.88] font-normal tracking-[-0.02em] text-[#e7dcc1] tabular-nums">
            Event:
          </div>

          <div className="min-w-0 flex-1 sm:pt-1">
            <h2 className="truncate font-heading text-base leading-tight font-medium tracking-[0.12em] text-[#e7dcc1] uppercase sm:text-2xl sm:tracking-[0.14em]">
              {current.title}
            </h2>
            <div className="mt-1.5 space-y-0.5 text-[11px] leading-snug tracking-[0.04em] text-[#b4a78a] sm:text-xs">
              {current.meta.filter(Boolean).map((line, i) => (
                <p key={i} className="truncate">
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2 pt-0.5 sm:pt-1">
          {onReturnToGate && (
            <button
              type="button"
              onClick={onReturnToGate}
              className="min-h-8 cursor-pointer border border-[#e7dcc1]/20 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#f07d48] uppercase transition-colors hover:border-[#e7dcc1]/55 hover:text-[#e7dcc1]"
            >
              Return to Gate
            </button>
          )}
          <p className="text-right font-mono text-[10px] leading-relaxed tracking-[0.08em] text-[#9e9278] tabular-nums sm:text-[11px]">
            No. {padCounter(safeIndex + 1)}
            <br />
            of {padCounter(count)}
          </p>
        </div>
      </header>

      {/* Angled Painting Frame Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartXRef.current = null
          draggedRef.current = false
        }}
        className="relative mx-auto my-2 flex min-h-0 w-full max-w-6xl flex-1 touch-pan-y items-center justify-center overflow-hidden"
        style={{ perspective: isCompact ? "820px" : "1150px" }}
      >
        {events.map((item, idx) => {
          const offset = idx - safeIndex
          const abs = Math.abs(offset)
          if (abs > 3) return null

          const isActive = offset === 0
          const sign = offset < 0 ? -1 : 1
          const translateX = isActive
            ? 0
            : sign * (spreadPx + (abs - 1) * stackStepPx)
          const rotateY = isActive ? 0 : sign * -28
          const scale = isActive ? 1 : Math.max(0.76, 0.9 - (abs - 1) * 0.06)
          const opacity = isActive ? 1 : Math.max(0.28, 0.78 - (abs - 1) * 0.24)
          const tone =
            item.frameTone ?? DEFAULT_TONES[idx % DEFAULT_TONES.length]

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (draggedRef.current) return
                if (isActive) {
                  setShowDetails((prev) => !prev)
                  item.onSelect?.()
                } else {
                  goTo(idx)
                }
              }}
              aria-label={
                isActive
                  ? `${showDetails ? "Hide" : "Show"} details for ${item.title}`
                  : `View ${item.title}`
              }
              aria-expanded={isActive ? showDetails : undefined}
              aria-current={isActive ? "true" : undefined}
              style={{
                zIndex: 20 - abs,
                opacity,
                transform: `translate3d(${translateX}px, 0, 0) rotateY(${rotateY}deg) scale(${scale})`,
              }}
              className={`absolute aspect-[3/4] h-[94%] max-h-[460px] w-auto max-w-[78vw] cursor-pointer overflow-hidden border-[6px] p-1 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:h-[90%] sm:max-h-[440px] sm:max-w-none sm:border-[11px] sm:p-2 ${FRAME_STYLES[tone]}`}
            >
              <img
                src={item.posterUrl}
                alt={item.title}
                draggable={false}
                loading={abs <= 1 ? "eager" : "lazy"}
                decoding="async"
                className="h-full w-full object-cover"
              />
              {!isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-black/35"
                />
              )}
            </button>
          )
        })}
      </div>


      {/* Bottom Area: Event Details + Timeline Tick Ruler */}
      <div className="relative z-10  mx-auto w-full max-w-6xl shrink-0">
        <div
          role="region"
          aria-label={`${current.title} details`}
          className="mb-1.5 flex min-h-[84px] flex-col justify-between gap-1.5 overflow-hidden border-t border-b border-[#e7dcc1]/18 bg-[#0b0907] px-3 py-2 sm:mb-2 sm:h-[96px] sm:min-h-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-5 sm:py-2.5"
        >
          <div className="min-w-0 flex-1  overflow-hidden">
            <div className="flex flex-wrap flex-col  items-baseline gap-x-4 gap-y-0.5 truncate">
              <h3 className="font-heading text-sm font-medium tracking-[0.14em] text-[#e7dcc1] uppercase">
                {current.title}
              </h3>
              {/* <span className="font-mono text-[11px] tracking-[0.06em] text-[#e7dcc1]/80 tabular-nums">
                Date & Time: {currentSchedule}
              </span> */}
              
              
              <span className="font-mono text-[11px] tracking-[0.06em] text-[#c9ad74] tabular-nums">
                Prize Pool: {current.prizePool}
              </span>
              <span className="font-mono text-[11px] tracking-[0.06em] text-[#b4a78a] tabular-nums">
                Duration: {current.duration}
              </span>
              

            </div>
            <p className="mt-1 line-clamp-2 max-w-[68ch] text-xs leading-relaxed text-[#b4a78a]">
              {current.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowDetails(false)}
            className="shrink-0 self-start font-mono text-[10px] tracking-[0.16em] text-[#9e9278] uppercase hover:text-[#e7dcc1] sm:self-center"
          >
            Close
          </button>
        </div>

        <nav aria-label="Event timeline" className="pt-1 pb-0.5">
          <div className="relative flex h-11 items-end border-t border-[#e7dcc1]/18">
            {events.map((item, idx) => {
              const isActive = idx === safeIndex
              const itemTick = isTbd(item.tickLabel) ? "TBD" : item.tickLabel!
              const itemIsTbd = isTbd(item.tickLabel)

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`Jump to ${item.title} (${itemTick})`}
                  aria-current={isActive ? "step" : undefined}
                  className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end focus:outline-none"
                >
                  <span
                    className={`w-px transition-colors duration-200 ${
                      isActive
                        ? "h-11 bg-[#e7dcc1]"
                        : "h-6 bg-[#e7dcc1]/22 group-hover:bg-[#e7dcc1]/55"
                    }`}
                  />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-[18px] size-1.5 rounded-full bg-[#e7dcc1]"
                    />
                  )}
                  <span
                    className={`mt-1 font-mono text-[10px] tracking-[0.06em] whitespace-nowrap tabular-nums ${
                      isActive
                        ? "text-[#e7dcc1]"
                        : itemIsTbd
                          ? "hidden"
                          : "hidden text-[#8d8169] sm:inline"
                    }`}
                  >
                    {/* {itemTick} */}
                  </span>
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </section>
  )
}
