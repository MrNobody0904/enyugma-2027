import { useEffect } from "react"
import { Volume2, VolumeX } from "lucide-react"
import type { GatePhase } from "@/components/SanctuaryCanvas"
import { TopBar } from "@/components/TopBar"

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
  useEffect(() => {
    if (gatePhase !== "closed") return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        // Leave Enter alone when it is pressing a focused button
        if (e.target instanceof Element && e.target.closest("button, a")) return
        e.preventDefault()
        onEnter(true)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [gatePhase, onEnter])

  if (gatePhase === "entered") return null

  const isOpening = gatePhase === "opening"

  return (
    <div
      className={`fixed inset-0 z-20 flex h-[100svh] flex-col justify-between ${
        isOpening ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      <div
        className={`relative z-10 transition-opacity duration-700 ${
          isOpening ? "opacity-0" : "opacity-100"
        }`}
      >
        <TopBar navLabel="Main">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={isMuted ? "Turn sound on" : "Turn sound off"}
            aria-pressed={!isMuted}
            className="plate plate-malai"
          >
            {isMuted ? (
              <VolumeX aria-hidden="true" className="size-4" />
            ) : (
              <Volume2 aria-hidden="true" className="size-4" />
            )}
            <span className="hidden sm:inline">
              {isMuted ? "Sound off" : "Sound on"}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenTeam}
            className="plate plate-malai"
          >
            Team
          </button>

          <button
            type="button"
            onClick={onOpenEvents}
            className="plate plate-malai"
          >
            Events
          </button>
          <button type="button"
          className="plate plate-malai"
            onClick={()=>{window.open("https://unstop.com/college-fests/enyugma-27-indian-institute-of-information-technology-iiit-bhagalpur-593879",  "_blank", "noopener,noreferrer")}}
          >
            Register Now
          </button>
        </TopBar>
      </div>

      <main
        className={`relative z-10 mx-auto mb-6 flex w-full max-w-xl flex-col items-center px-5 text-center transition-all duration-700 sm:mb-8 ${
          isOpening ? "scale-[1.03] opacity-0" : "opacity-100"
        }`}
      >
        <h1>
          <img
            className="h-auto w-[min(76vw,25rem)] drop-shadow-[0_6px_0_rgba(53,9,15,0.55)]"
            src="/assets/enyugma-title.svg"
            alt="Enyugma 2027"
          />
        </h1>

        <div className="mt-6 flex w-full max-w-xs flex-col items-stretch justify-center gap-4 sm:max-w-none sm:flex-row sm:items-center">
          <button
            type="button"
            disabled={isOpening}
            onClick={() => onEnter(true)}
            className="plate min-h-13 px-7 text-xl"
          >
            Open the doors
          </button>
          <button
            type="button"
            disabled={isOpening}
            onClick={() => onEnter(false)}
            className="plate plate-malai min-h-13 px-6 text-lg"
          >
            Enter without sound
          </button>
        </div>
      </main>
    </div>
  )
}
