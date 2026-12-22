import { useEffect, useRef, useState } from "react"
import { EventPoster } from "@/components/EventPosterArt"
import { TopBar } from "@/components/TopBar"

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
  onOpenTeam?: () => void
}

const FRAME_STYLES: Record<
  NonNullable<FramedEventPoster["frameTone"]>,
  string
> = {
  gold: "border-haldi",
  walnut: "border-katha",
  bronze: "border-mor",
}

const DEFAULT_TONES: NonNullable<FramedEventPoster["frameTone"]>[] = [
  "gold",
  "walnut",
  "bronze",
]

function isTbd(value?: string): boolean {
  if (!value) return true
  const v = value.trim().toUpperCase()
  return v === "" || v === "TBD" || v === "TBA" || v.includes("TBD")
}

export function EventPosterCarousel({
  events,
  initialIndex = 0,
  onActiveChange,
  onReturnToGate,
  onOpenTeam,
}: EventPosterCarouselProps) {
  const count = events.length
  const clampedInitial =
    count > 0 ? Math.max(0, Math.min(count - 1, initialIndex)) : 0
  const [activeIndex, setActiveIndex] = useState(clampedInitial)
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
  const schedule = [current.displayMark, current.tickLabel].filter(
    (v) => !isTbd(v)
  )

  const goTo = (next: number) => {
    // The line-up wraps, so there is always a poster on both sides
    const wrapped = (next + count) % count
    if (wrapped === safeIndex) return
    setActiveIndex(wrapped)
    onActiveChange?.(events[wrapped], wrapped)
  }

  const handleWheel = (e: React.WheelEvent<HTMLElement>) => {
    const dominant =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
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
      onReturnToGate?.()
    } else if (
      (e.key === "Enter" || e.key === " ") &&
      e.target === e.currentTarget
    ) {
      e.preventDefault()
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
      aria-label="Events"
      className="flex h-[100svh] max-h-[100svh] w-full flex-col overflow-hidden bg-katha bg-[url(/textures/retro/patchwork.webp)] bg-cover bg-center text-katha-deep outline-none select-none"
    >
      <TopBar navLabel="Main" className="shrink-0">
        {onOpenTeam && (
          <button
            type="button"
            onClick={onOpenTeam}
            className="plate plate-malai"
          >
            Team
          </button>
        )}
        {onReturnToGate && (
          <button
            type="button"
            onClick={onReturnToGate}
            className="plate plate-malai"
          >
            Gate
          </button>
        )}
        <button type="button"
          className="plate plate-malai"
            onClick={()=>{window.open("https://unstop.com/college-fests/enyugma-27-indian-institute-of-information-technology-iiit-bhagalpur-593879",  "_blank", "noopener,noreferrer")}}
        >
          Register Now
        </button>
      </TopBar>

      {/* Ochre panel laid over the patchwork */}
      <div className="mx-3 my-3 flex min-h-0 flex-1 flex-col items-center border-[5px] border-katha bg-haldi bg-[repeating-conic-gradient(from_0deg_at_50%_38%,#f2b021_0_5deg,#efab1e_5deg_10deg)] px-3 pt-2 pb-2 outline-3 -outline-offset-[11px] outline-katha sm:mx-12 sm:my-6 sm:px-8 sm:pt-4">
        <div className="flex w-full max-w-6xl shrink-0 items-baseline justify-between gap-4 px-2">
          <h1
            className="signpaint text-4xl sm:text-6xl"
            style={
              {
                "--sign-ink": "#c8321f",
                "--sign-shade": "#35090f",
              } as React.CSSProperties
            }
          >
            Events
          </h1>
          <p className="font-heading text-xl tabular-nums sm:text-2xl">
            {safeIndex + 1} of {count}
          </p>
        </div>

        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragStartXRef.current = null
            draggedRef.current = false
          }}
          className="relative my-1 flex min-h-0 w-full max-w-6xl flex-1 touch-pan-y items-center justify-center overflow-hidden"
          style={{ perspective: isCompact ? "820px" : "1150px" }}
        >
          {events.map((item, idx) => {
            const half = Math.floor(count / 2)
            const offset = ((idx - safeIndex + half + count) % count) - half
            const abs = Math.abs(offset)
            if (abs > 2) return null

            const isActive = offset === 0
            const sign = offset < 0 ? -1 : 1
            const translateX = isActive
              ? 0
              : sign * (spreadPx + (abs - 1) * stackStepPx)
            const rotateY = isActive ? 0 : sign * -28
            const scale = isActive ? 1 : Math.max(0.76, 0.9 - (abs - 1) * 0.06)
            const tone =
              item.frameTone ?? DEFAULT_TONES[idx % DEFAULT_TONES.length]

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (draggedRef.current) return
                  if (isActive) item.onSelect?.()
                  else goTo(idx)
                }}
                aria-label={isActive ? item.title : `View ${item.title}`}
                aria-current={isActive ? "true" : undefined}
                style={{
                  zIndex: 20 - abs,
                  transform: `translate3d(${translateX}px, 0, 0) rotateY(${rotateY}deg) scale(${scale})`,
                }}
                className={`absolute aspect-[3/4] h-[94%] max-h-[480px] w-auto max-w-[72vw] cursor-pointer overflow-hidden border-[6px] bg-katha transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:max-w-none sm:border-[9px] ${FRAME_STYLES[tone]} ${
                  isActive ? "shadow-[7px_7px_0_#35090f]" : ""
                }`}
              >
                <EventPoster
                  index={idx}
                  title={item.title}
                  category={item.meta[1] ?? ""}
                  footer={item.prizePool}
                  src={item.posterUrl}
                  eager={abs <= 1}
                />
                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-katha-deep"
                    style={{ opacity: 0.18 + abs * 0.14 }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div
          aria-live="polite"
          className="mt-1 w-full max-w-4xl shrink-0 border-2 border-katha-deep bg-malai px-4 pt-3 pb-2 sm:px-6"
        >
          <div className="flex flex-col gap-x-8 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-heading text-2xl leading-tight text-sindoor sm:text-3xl">
              {current.title}
            </h2>
            <p className="font-bold">
              {isTbd(current.prizePool)
                ? "Prize to be announced"
                : current.prizePool}
            </p>
          </div>
          <p className="mt-0.5 line-clamp-3 text-[15px] leading-snug sm:line-clamp-2 sm:text-base">
            {current.description}
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-x-5 text-sm font-bold text-katha">
            {[...current.meta, current.duration, ...schedule]
              .filter((v): v is string => !isTbd(v))
              .map((v) => (
                <li key={v}>{v.replace(" · ", ", ")}</li>
              ))}
              
          </ul>
          <a className="text-md font-extrabold text-katha" href="https://unstop.com/college-fests/enyugma-27-indian-institute-of-information-technology-iiit-bhagalpur-593879">Register Now!!</a>
       
        </div>

        {/* A string of marigolds, one per event */}
        <nav aria-label="All events" className="mt-1 w-full max-w-4xl shrink-0">
          <div className="relative flex h-8 items-center">
            <span
              aria-hidden="true"
              className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-mor"
            />
            {events.map((item, idx) => {
              const isActive = idx === safeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={item.title}
                  title={item.title}
                  aria-current={isActive ? "step" : undefined}
                  className="group relative flex h-full flex-1 cursor-pointer items-center justify-center"
                >
                  <span
                    className={`block rounded-full border-2 border-katha-deep transition-[width,height] duration-200 motion-reduce:transition-none ${
                      isActive
                        ? "size-5 bg-sindoor sm:size-6"
                        : "size-2.5 bg-[#ff8a1c] group-hover:size-4 sm:size-3.5"
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </nav>
      </div>
    </section>
  )
}
