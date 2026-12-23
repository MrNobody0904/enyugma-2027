import { ChevronDown, MoveHorizontal } from "lucide-react"
import { FILM_STOP, type FilmState } from "@/lib/walk"

interface WalkHintsProps {
  scrollProgress: number
  filmState: FilmState
  /** The visitor cannot walk on until the film ends */
  held: boolean
  filmTime: number
  filmDuration: number
  hasLooked: boolean
  onSkipFilm: () => void
}

/** One line at the foot of the corridor saying what the visitor can do now. */
export function WalkHints({
  scrollProgress,
  filmState,
  held,
  filmTime,
  filmDuration,
  hasLooked,
  onSkipFilm,
}: WalkHintsProps) {
  if (held) {
    const left = Math.max(0, Math.ceil(filmDuration - filmTime))
    const ratio = filmDuration > 0 ? Math.min(1, filmTime / filmDuration) : 0
    return (
      <div className="walk-hint" role="status">
        <div className="flex w-[min(92vw,30rem)] items-center gap-4 rounded-[4px] bg-katha-deep py-3 pr-4 pl-4 text-malai">
          <div className="min-w-0 flex-1">
            <p className="flex items-baseline justify-between gap-4 font-heading text-sm sm:text-lg">
              <span>Opens after the reel</span>
              <span aria-hidden="true" className="tabular-nums">
                0:{String(left).padStart(2, "0")}
              </span>
            </p>
            <div aria-hidden="true" className="mt-1 h-2 bg-katha">
              <div
                className="h-full origin-left bg-haldi transition-transform duration-300 ease-linear"
                style={{ transform: `scaleX(${ratio})` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={onSkipFilm}
            className="plate pointer-events-auto shrink-0"
          >
            Skip reel
          </button>
        </div>
      </div>
    )
  }

  const atScreen = Math.abs(scrollProgress - FILM_STOP) < 0.03
  let hint: "start" | "look" | "onwards" | null = null
  if (filmState === "done" && atScreen) hint = "onwards"
  else if (scrollProgress < 0.04) hint = "start"
  else if (!hasLooked && scrollProgress > 0.27 && scrollProgress < FILM_STOP) {
    hint = "look"
  }
  if (!hint) return null

  return (
    <div className="walk-hint" role="status">
      <p className="flex items-center gap-2 rounded-[4px] bg-katha-deep px-4 pt-2 pb-1 text-center font-heading text-base text-malai sm:text-lg">
        {hint === "start" && "Scroll to walk, drag to look around"}
        {hint === "look" && (
          <>
            <MoveHorizontal
              aria-hidden="true"
              className="mb-1 size-5 shrink-0 text-haldi"
            />
            Drag sideways to look at the walls
          </>
        )}
        {hint === "onwards" && (
          <>
            Scroll to keep walking
            <ChevronDown
              aria-hidden="true"
              className="mb-1 size-5 shrink-0 text-haldi"
            />
          </>
        )}
      </p>
    </div>
  )
}
