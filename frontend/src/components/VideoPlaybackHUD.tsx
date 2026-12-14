import {
  ArrowUp,
  DoorClosed,
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react"
import { VIDEO_REELS, type VideoReel } from "@/data/exhibition"
import type { VideoTelemetry } from "@/components/SanctuaryCanvas"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface VideoPlaybackHUDProps {
  visible: boolean
  scrollProgress: number
  filmProgress: number
  telemetry: VideoTelemetry
  activeReel: VideoReel
  isAutoPlaying: boolean
  playbackRate: number
  isMuted: boolean
  cinemaFocus: boolean
  onScrubFilm: (normalizedFilmProgress: number) => void
  onToggleAutoPlay: () => void
  onCyclePlaybackRate: () => void
  onSelectReel: (reel: VideoReel) => void
  onToggleMute: () => void
  onToggleCinemaFocus: () => void
  onJumpToHero: () => void
  onRestartFilm: () => void
  onReturnToGate: () => void
}

function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00.0"
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const tenths = Math.floor((seconds % 1) * 10)
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`
}

export function VideoPlaybackHUD({
  visible,
  scrollProgress,
  filmProgress,
  telemetry,
  activeReel,
  isAutoPlaying,
  playbackRate,
  isMuted,
  cinemaFocus,
  onScrubFilm,
  onToggleAutoPlay,
  onCyclePlaybackRate,
  onSelectReel,
  onToggleMute,
  onToggleCinemaFocus,
  onJumpToHero,
  onRestartFilm,
  onReturnToGate,
}: VideoPlaybackHUDProps) {
  if (!visible || scrollProgress > 0.91) return null

  const isOnHero = scrollProgress < 0.14 && !cinemaFocus
  const filmPct = Math.round(filmProgress * 100)

  return (
    <section
      aria-label="Scroll-Controlled Video Playback Controls "
      className="fixed inset-x-0 bottom-3 z-30 mx-auto w-[calc(100%-1.5rem)] max-w-4xl animate-in fade-in slide-in-from-bottom-6 duration-700 md:bottom-5"
    >
      <div className="border hidden  border-amber-200/15 bg-[#120b07]/82 px-4 py-2.5 shadow-[0_20px_60px_rgba(0,0,0,0.78)] backdrop-blur-2xl transition-all duration-300 md:px-5 md:py-3">
        {/* Compact Top Row on Film Stage */}
        {!isOnHero && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Badge
                variant="outline"
                className="border-amber-300/35 bg-amber-300/10 px-2 py-0.5 text-[10px] tracking-[0.18em] text-amber-200 uppercase"
              >
                {isAutoPlaying ? "Auto-Play Sync" : "Scroll Scrub"}
              </Badge>
              <span className="truncate font-serif text-base text-stone-100">
                {activeReel.title}
              </span>
              <span className="hidden text-[11px] tracking-[0.14em] text-stone-400 uppercase sm:inline">
                · {activeReel.subtitle}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Film className="mr-0.5 hidden size-3.5 text-stone-400 sm:block" />
              {VIDEO_REELS.map((reel, idx) => {
                const selected = reel.id === activeReel.id
                return (
                  <Button
                    key={reel.id}
                    type="button"
                    size="xs"
                    variant={selected ? "default" : "ghost"}
                    onClick={() => onSelectReel(reel)}
                    className={
                      selected
                        ? "bg-amber-300 text-[10px] font-semibold tracking-[0.15em] text-stone-950 uppercase hover:bg-amber-200"
                        : "border border-white/10 bg-white/5 text-[10px] tracking-[0.15em] text-stone-300 uppercase hover:border-amber-200/40 hover:text-amber-100"
                    }
                  >
                    0{idx + 1}
                  </Button>
                )
              })}
            </div>
          </div>
        )}

        {/* Interactive Scrubber + Transport */}
        <div className="hidden flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onToggleAutoPlay}
                    className="h-8 border-amber-300/35 bg-amber-300/10 px-2.5 text-[11px] tracking-[0.15em] text-amber-100 uppercase hover:bg-amber-300/20"
                  />
                }
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="size-3.5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="size-3.5" />
                    Play
                  </>
                )}
              </TooltipTrigger>
              <TooltipContent>
                {isAutoPlaying
                  ? "Pause auto-advance and scrub with scroll"
                  : "Auto-play festival reel"}
              </TooltipContent>
            </Tooltip>

            {isOnHero && (
              <span className="hidden text-[10px] tracking-[0.2em] text-amber-200/80 uppercase sm:inline">
                Scroll to Scrub Film
              </span>
            )}
          </div>

          <span className="w-14 shrink-0 font-mono text-[11px] text-amber-200 tabular-nums">
            {formatTimecode(telemetry.currentTime)}
          </span>

          <div className="min-w-[120px] flex-1">
            <Slider
              aria-label="Scrub festival video playback"
              min={0}
              max={1000}
              step={1}
              value={[Math.round(filmProgress * 1000)]}
              onValueChange={(value) => {
                const raw = Array.isArray(value) ? value[0] : value
                if (typeof raw === "number") {
                  onScrubFilm(raw / 1000)
                }
              }}
              className="cursor-pointer"
            />
          </div>

          <span className="w-14 shrink-0 text-right font-mono text-[11px] text-stone-400 tabular-nums">
            {formatTimecode(telemetry.duration)}
          </span>

          <div className="flex items-center gap-1">
            {!isOnHero && (
              <>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        onClick={onRestartFilm}
                        aria-label="Restart reel"
                        className="text-stone-300 hover:bg-white/10 hover:text-amber-100"
                      />
                    }
                  >
                    <RotateCcw className="size-3.5" />
                  </TooltipTrigger>
                  <TooltipContent>Restart reel (00:00)</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={onCyclePlaybackRate}
                        className="px-2 font-mono text-[11px] text-stone-300 hover:bg-white/10 hover:text-amber-100"
                      />
                    }
                  >
                    {playbackRate}×
                  </TooltipTrigger>
                  <TooltipContent>Auto-play speed</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        onClick={onJumpToHero}
                        aria-label="Back to Hero Veranda"
                        className="text-stone-300 hover:bg-white/10 hover:text-amber-100"
                      />
                    }
                  >
                    <ArrowUp className="size-3.5" />
                  </TooltipTrigger>
                  <TooltipContent>Back to Veranda Hero</TooltipContent>
                </Tooltip>
              </>
            )}

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={onToggleCinemaFocus}
                    aria-label="Toggle cinema focus"
                    className={
                      cinemaFocus
                        ? "bg-amber-300/20 text-amber-200 hover:bg-amber-300/30"
                        : "text-stone-300 hover:bg-white/10 hover:text-amber-100"
                    }
                  />
                }
              >
                {cinemaFocus ? (
                  <Minimize2 className="size-3.5" />
                ) : (
                  <Maximize2 className="size-3.5" />
                )}
              </TooltipTrigger>
              <TooltipContent>
                {cinemaFocus ? "Exit Cinema Focus" : "Focus Cinema Screen"}
              </TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    onClick={onToggleMute}
                    aria-label={isMuted ? "Enable sound" : "Mute sound"}
                    className="text-stone-300 hover:bg-white/10 hover:text-amber-100"
                  />
                }
              >
                {isMuted ? (
                  <VolumeX className="size-3.5 text-stone-400" />
                ) : (
                  <Volume2 className="size-3.5 text-amber-300" />
                )}
              </TooltipTrigger>
              <TooltipContent>
                {isMuted ? "Enable Ambient Sound" : "Mute Ambient Sound"}
              </TooltipContent>
            </Tooltip>

            <Separator orientation="vertical" className="mx-0.5 h-4 bg-white/15" />

            <span className="hidden px-1 font-mono text-[10px] text-stone-400 md:inline">
              {filmPct}%
            </span>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={onReturnToGate}
                    className="text-[11px] tracking-[0.14em] text-stone-300 uppercase hover:bg-white/10 hover:text-amber-100"
                  />
                }
              >
                <DoorClosed className="size-3.5" />
                <span className="hidden sm:inline">Gate</span>
              </TooltipTrigger>
              <TooltipContent>Close doors & return to gate</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </section>
  )
}
