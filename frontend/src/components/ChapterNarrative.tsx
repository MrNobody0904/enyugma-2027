import { EXHIBITION_CHAPTERS } from "@/data/exhibition"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface ChapterNarrativeProps {
  visible: boolean
  scrollProgress: number
  cinemaFocus: boolean
  onJumpToProgress: (progress: number) => void
}

export function ChapterNarrative({
  visible,
  scrollProgress,
  cinemaFocus,
  onJumpToProgress,
}: ChapterNarrativeProps) {
  if (!visible) return null

  const activeChapter =
    EXHIBITION_CHAPTERS.find(
      (ch) =>
        scrollProgress >= ch.progressStart && scrollProgress <= ch.progressEnd
    ) ?? EXHIBITION_CHAPTERS[EXHIBITION_CHAPTERS.length - 1]

  // Reveal the floating chapter plaque inside the gallery/alley once start texts fade out, hide on final screen
  const showFilmPlaque = scrollProgress >= 0.16 && scrollProgress < 0.88

  return (
    <>
      {showFilmPlaque && (
        <aside
          className={`pointer-events-none fixed top-5 left-5 z-20 max-w-sm animate-in fade-in duration-500 transition-opacity md:top-8 md:left-8 ${
            cinemaFocus ? "opacity-35 hover:opacity-100" : "opacity-100"
          }`}
        >
          <div className="pointer-events-auto border border-amber-200/15 bg-[#120b07]/75 p-4 backdrop-blur-xl md:p-5">
            <div className="flex items-center justify-between gap-3">
              <Badge
                variant="outline"
                className="border-amber-300/35 bg-amber-300/10 px-2 py-0.5 text-[10px] tracking-[0.2em] text-amber-200 uppercase"
              >
                Chapter {activeChapter.numeral}
              </Badge>
              <span className="font-mono text-[10px] tracking-[0.18em] text-stone-400 uppercase">
                {activeChapter.cameraNote}
              </span>
            </div>

            <h2 className="mt-2.5 font-serif text-2xl font-normal tracking-wide text-stone-100 md:text-3xl">
              {activeChapter.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-300/85">
              {activeChapter.description}
            </p>
          </div>
        </aside>
      )}

      {/* Right-Edge Vertical Chapter Rail */}
      <nav
        aria-label="Festival Chapters"
        className="fixed top-1/2 right-4 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 md:right-7 md:flex"
      >
        {EXHIBITION_CHAPTERS.map((chapter) => {
          const isActive = chapter.id === activeChapter.id
          return (
            <Tooltip key={chapter.id}>
              <TooltipTrigger
                onClick={() =>
                  onJumpToProgress(
                    chapter.progressStart === 0
                      ? 0
                      : chapter.progressStart + 0.02
                  )
                }
                className="group flex items-center gap-2.5 py-1 text-right focus:outline-none"
              >
                <span
                  className={`text-[10px] tracking-[0.2em] uppercase transition-all ${
                    isActive
                      ? "text-amber-200 opacity-100"
                      : "text-stone-400 opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {chapter.numeral}. {chapter.title}
                </span>
                <span
                  className={`block transition-all duration-300 ${
                    isActive
                      ? "h-5 w-1.5 bg-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.85)]"
                      : "h-2 w-1 bg-white/25 group-hover:h-3 group-hover:bg-amber-200/70"
                  }`}
                />
              </TooltipTrigger>
              <TooltipContent side="left">
                <span>
                  Jump to {chapter.title} ({chapter.years})
                </span>
              </TooltipContent>
            </Tooltip>
          )
        })}
      </nav>
    </>
  )
}
