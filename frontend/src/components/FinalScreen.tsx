import { Calendar, DoorClosed, Flame, MapPin, RotateCcw, Sparkles } from "lucide-react"
import { FEST_DETAILS } from "@/data/exhibition"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface FinalScreenProps {
  visible: boolean
  scrollProgress: number
  onWalkAgain: () => void
  onReplayBurn: () => void
  onReturnToGate: () => void
}

export function FinalScreen({
  visible,
  scrollProgress,
  onWalkAgain,
  onReplayBurn,
  onReturnToGate,
}: FinalScreenProps) {
  if (!visible) return null

  // Reveals smoothly as the paper wall burns off across scrollProgress 0.87..0.97
  const reveal = Math.max(0, Math.min(1, (scrollProgress - 0.87) / 0.09))
  if (reveal <= 0.01) return null

  const isInteractive = reveal > 0.45

  return (
    <section
      aria-label="Enyugma 2027 Final Screen"
      style={{
        opacity: reveal,
        transform: `translate3d(0, ${(1 - reveal) * 28}px, 0)`,
      }}
      className={`fixed inset-0 z-20 flex items-center justify-center overflow-y-auto px-6 py-16 transition-opacity duration-300 ${
        isInteractive ? "pointer-events-auto" : "pointer-events-none"
      }`}
    >
      {/* Warm Ash & Ember Ambient Backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(234,88,12,0.18)_0%,rgba(14,9,6,0.92)_68%)]" />

      <div className="relative z-10 mx-auto w-full max-w-4xl border border-amber-300/25 bg-[#120b07]/85 p-6 shadow-[0_32px_100px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/15 pb-4">
          <Badge
            variant="outline"
            className="border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[10px] tracking-[0.22em] text-amber-200 uppercase"
          >
            <Sparkles className="mr-1.5 size-3 text-amber-300" />
            {FEST_DETAILS.edition}
          </Badge>

          <div className="flex items-center gap-4 text-[11px] tracking-[0.2em] text-stone-300 uppercase">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 text-amber-300" />
              Nov 2027
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-amber-300" />
              {FEST_DETAILS.institution}
            </span>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-[10px] tracking-[0.34em] text-amber-300/85 uppercase">
            Beyond The Burned Parchment
          </p>
          <h2 className="mt-2 font-heading text-5xl font-extrabold tracking-[0.12em] uppercase sm:text-6xl">
            <span className="bg-gradient-to-b from-amber-50 via-amber-300 to-amber-600 bg-clip-text text-transparent">
              {FEST_DETAILS.name} &apos;27
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl font-serif text-xl font-light text-stone-200 sm:text-2xl">
            {FEST_DETAILS.tagline}
          </p>
        </div>

        {/* 4 Clean Fest Tracks */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FEST_DETAILS.tracks.map((track, idx) => (
            <div
              key={track.title}
              className="border border-amber-200/15 bg-black/35 p-4 transition-colors hover:border-amber-300/40"
            >
              <span className="font-mono text-[10px] tracking-[0.22em] text-amber-300/80 uppercase">
                Arena 0{idx + 1}
              </span>
              <h3 className="mt-1 font-serif text-xl text-stone-100">
                {track.title}
              </h3>
              <p className="mt-1 text-xs text-stone-400">{track.meta}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            size="lg"
            onClick={onWalkAgain}
            className="h-11 border border-amber-300/60 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400 px-6 text-xs font-semibold tracking-[0.2em] text-stone-950 uppercase hover:brightness-105"
          >
            <RotateCcw className="mr-1.5 size-3.5" />
            Walk Alley Again
          </Button>

          <Button
            type="button"
            size="lg"
            variant="outline"
            onClick={onReplayBurn}
            className="h-11 border-amber-200/25 bg-black/40 px-5 text-xs tracking-[0.18em] text-amber-100 uppercase hover:border-amber-300/50 hover:bg-black/65"
          >
            <Flame className="mr-1.5 size-3.5 text-orange-400" />
            Replay Paper Burn
          </Button>

          <Button
            type="button"
            size="lg"
            variant="ghost"
            onClick={onReturnToGate}
            className="h-11 border border-white/15 bg-black/30 px-5 text-xs tracking-[0.18em] text-stone-300 uppercase hover:border-amber-200/40 hover:text-amber-100"
          >
            <DoorClosed className="mr-1.5 size-3.5" />
            Close Gate
          </Button>
        </div>
      </div>
    </section>
  )
}
