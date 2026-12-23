import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import Lenis from "lenis"
import { VIDEO_REELS, type VideoReel, FEST_EVENTS } from "@/data/exhibition"
import {
  PAST_EVENT_PAINTINGS,
  type PastEventPainting,
} from "@/data/pastEventPaintings"
import { SanctuaryAudio } from "@/lib/audio"
import type { GatePhase, VideoTelemetry } from "@/components/SanctuaryCanvas"

const SanctuaryCanvas = lazy(() =>
  import("@/components/SanctuaryCanvas").then((mod) => ({
    default: mod.SanctuaryCanvas,
  }))
)

import { GateOverlay } from "@/components/GateOverlay"
import { AlleyIntroTexts } from "@/components/AlleyIntroTexts"
import { WalkHints } from "@/components/WalkHints"
import { SanctuaryPreloader } from "@/components/SanctuaryLoader"
import {
  EventPosterCarousel,
  type FramedEventPoster,
} from "@/components/eventpage"
import { TooltipProvider } from "@/components/ui/tooltip"
import { TeamPage } from "./components/teampage"
import { FILM_STOP, WALK_END, WALK_VH, type FilmState } from "@/lib/walk"

export function App() {
  const [gatePhase, setGatePhase] = useState<GatePhase>("closed")
  const [showEventPage, setShowEventPage] = useState(false)
  const [showTeamPage, setShowTeamPage] = useState(false)
  const [isLoaderMounted, setIsLoaderMounted] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [forceReady, setForceReady] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeReel] = useState<VideoReel>(VIDEO_REELS[0])
  const [paintings] = useState<PastEventPainting[]>(PAST_EVENT_PAINTINGS)
  const [filmState, setFilmState] = useState<FilmState>("waiting")
  /** Once seen through, later walks play the film without holding anyone */
  const [filmSeen, setFilmSeen] = useState(false)
  const [hasLooked, setHasLooked] = useState(false)
  const [lookingAway, setLookingAway] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [telemetry, setTelemetry] = useState<VideoTelemetry>({
    currentTime: 0,
    duration: 24,
    isReady: false,
    usingProceduralFallback: false,
  })

  const scrollProgressRef = useRef(0)
  const walkRef = useRef<HTMLDivElement | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const audioRef = useRef<SanctuaryAudio | null>(null)

  // The page itself ends at the screen until the film has been seen, so no
  // wheel, swipe, key or scrollbar can carry anyone past it.
  const held = filmState === "playing" && !filmSeen
  const reach = filmSeen ? 1 : FILM_STOP
  const spacerVh = 100 + WALK_VH * reach
  const walkState = useRef({ filmState, held, reach, spacerVh })
  useLayoutEffect(() => {
    walkState.current = { filmState, held, reach, spacerVh }
  }, [filmState, held, reach, spacerVh])

  const sceneReady = telemetry.isReady || forceReady
  const effectiveProgress = sceneReady ? 100 : loadingProgress
  const statusLabel =
    effectiveProgress < 35
      ? "Hanging the marigolds"
      : effectiveProgress < 75
        ? "Painting the corridor"
        : effectiveProgress < 100
          ? "Loading the film"
          : "The doors are ready"

  // Advance progress asynchronously up to 90% while scene & video warm up
  useEffect(() => {
    if (!isLoaderMounted || sceneReady) return
    const tickId = window.setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 90) return prev
        const step = Math.max(1, Math.round((92 - prev) * 0.14))
        return Math.min(90, prev + step)
      })
    }, 110)

    const fallbackId = window.setTimeout(() => {
      setForceReady(true)
    }, 4200)

    return () => {
      window.clearInterval(tickId)
      window.clearTimeout(fallbackId)
    }
  }, [isLoaderMounted, sceneReady])

  const handleLoaderComplete = useCallback(() => {
    setIsLoaderMounted(false)
  }, [])

  const framedEvents = useMemo<FramedEventPoster[]>(
    () =>
      FEST_EVENTS.map((event) => ({
        id: event.id,
        displayMark: event.dayLabel,
        tickLabel: event.timeSlot,
        title: event.title,
        meta: [event.venue, event.category, event.format],
        prizePool: event.prizePool,
        duration: event.duration,
        description: event.description,
        posterUrl: event.posterUrl,
        frameTone: event.frameTone,
      })),
    []
  )

  useEffect(() => {
    const audio = new SanctuaryAudio()
    audioRef.current = audio
    return () => {
      audio.dispose()
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    if (gatePhase !== "entered" || showEventPage || showTeamPage) {
      document.documentElement.style.overflow =
        showEventPage || showTeamPage ? "" : "hidden"
      document.body.style.overflow =
        showEventPage || showTeamPage ? "" : "hidden"
      window.scrollTo(0, 0)
      scrollProgressRef.current = 0
      lenisRef.current?.destroy()
      lenisRef.current = null
      return
    }

    document.documentElement.style.overflow = ""
    document.body.style.overflow = ""
    window.scrollTo(0, 0)

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis

    const updateProgressFromScroll = () => {
      const { filmState, held, reach, spacerVh } = walkState.current
      const walk = walkRef.current
      if (!walk || held) return
      const walkPx = (walk.offsetHeight / spacerVh) * WALK_VH
      if (walkPx <= 0) return
      const nextScroll = Math.max(0, Math.min(reach, window.scrollY / walkPx))
      scrollProgressRef.current = nextScroll
      setScrollProgress(nextScroll)
      audioRef.current?.updateScrollDepth(nextScroll)

      if (filmState === "waiting" && nextScroll >= FILM_STOP - 0.004) {
        setFilmState("playing")
      }
      if (nextScroll >= WALK_END) setShowEventPage(true)
    }

    window.addEventListener("scroll", updateProgressFromScroll, {
      passive: true,
    })

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", updateProgressFromScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [gatePhase, showEventPage, showTeamPage])

  // While the film runs the visitor stays put, in both directions
  useEffect(() => {
    if (!held) return
    const lenis = lenisRef.current
    lenis?.stop()
    const heldY = window.scrollY
    const block = (e: Event) => {
      if (e.cancelable) e.preventDefault()
    }
    const blockKeys = (e: KeyboardEvent) => {
      const keys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]
      const onControl =
        e.target instanceof Element && e.target.closest("button, a")
      if (keys.includes(e.key) || (e.key === " " && !onControl)) {
        e.preventDefault()
      }
    }
    const pin = () => {
      if (Math.abs(window.scrollY - heldY) > 1) window.scrollTo(0, heldY)
    }
    window.addEventListener("wheel", block, { passive: false })
    window.addEventListener("touchmove", block, { passive: false })
    window.addEventListener("keydown", blockKeys)
    window.addEventListener("scroll", pin)
    return () => {
      window.removeEventListener("wheel", block)
      window.removeEventListener("touchmove", block)
      window.removeEventListener("keydown", blockKeys)
      window.removeEventListener("scroll", pin)
      lenis?.resize()
      lenis?.start()
    }
  }, [held])

  useEffect(() => {
    const inCorridor =
      gatePhase === "entered" && !showEventPage && !showTeamPage
    audioRef.current?.setDucked(inCorridor && filmState === "playing")
  }, [filmState, gatePhase, showEventPage, showTeamPage])

  // Reached when the film runs out, and when the visitor skips it
  const handleFilmEnd = useCallback(() => {
    setFilmState("done")
    setFilmSeen(true)
  }, [])

  const handleFirstLook = useCallback(() => setHasLooked(true), [])

  const handleEnter = useCallback(async (withSound: boolean) => {
    setShowEventPage(false)
    setShowTeamPage(false)
    setIsMuted(!withSound)
    setGatePhase("opening")
    if (audioRef.current) {
      await audioRef.current.start(withSound)
      if (withSound) {
        audioRef.current.playGateOpenChime()
      }
    }
  }, [])

  const handleToggleSound = useCallback(async () => {
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (audioRef.current) {
      await audioRef.current.start(!nextMuted)
    }
  }, [isMuted])

  const handleGateOpened = useCallback(() => {
    setGatePhase("entered")
  }, [])

  const handleGateClosed = useCallback(() => {
    scrollProgressRef.current = 0
    setScrollProgress(0)
  }, [])

  const handleOpenEvents = useCallback(() => {
    setShowTeamPage(false)
    setShowEventPage(true)
  }, [])

  const handleOpenTeam = useCallback(() => {
    setShowEventPage(false)
    setShowTeamPage(true)
  }, [])

  const handleReturnToGate = useCallback(() => {
    setShowEventPage(false)
    setShowTeamPage(false)
    setFilmState("waiting")
    setLookingAway(false)
    scrollProgressRef.current = 0
    setScrollProgress(0)
    setGatePhase("closed")
  }, [])

  if (showTeamPage) {
    return (
      <main className="min-h-[100svh] w-full animate-in bg-katha-deep duration-700 fade-in">
        <TeamPage
          onReturnToGate={handleReturnToGate}
          onOpenEvents={handleOpenEvents}
        />
      </main>
    )
  }

  if (showEventPage) {
    return (
      <main className="min-h-[100svh] w-full animate-in bg-katha-deep duration-700 fade-in">
        <EventPosterCarousel
          events={framedEvents}
          onReturnToGate={handleReturnToGate}
          onOpenTeam={handleOpenTeam}
        />
      </main>
    )
  }

  return (
    <TooltipProvider>
      <div className="relative min-h-[100svh] touch-pan-y bg-katha-deep text-malai">
        {isLoaderMounted && (
          <SanctuaryPreloader
            progress={effectiveProgress}
            statusLabel={statusLabel}
            onComplete={handleLoaderComplete}
          />
        )}

        <Suspense fallback={null}>
          <SanctuaryCanvas
            gatePhase={gatePhase}
            scrollProgressRef={scrollProgressRef}
            activeReel={activeReel}
            paintings={paintings}
            filmState={filmState}
            isMuted={isMuted}
            onGateOpened={handleGateOpened}
            onGateClosed={handleGateClosed}
            onTelemetry={setTelemetry}
            onFilmEnd={handleFilmEnd}
            onFirstLook={handleFirstLook}
            onLookAway={setLookingAway}
          />
        </Suspense>

        <GateOverlay
          gatePhase={gatePhase}
          isVideoReady={telemetry.isReady}
          isMuted={isMuted}
          onEnter={handleEnter}
          onToggleSound={handleToggleSound}
          onOpenEvents={handleOpenEvents}
          onOpenTeam={handleOpenTeam}
        />

        <AlleyIntroTexts
          visible={gatePhase === "entered"}
          scrollProgress={scrollProgress}
          lookingAway={lookingAway}
          isMuted={isMuted}
          onToggleSound={handleToggleSound}
          onReturnToGate={handleReturnToGate}
        />

        {gatePhase === "entered" && (
          <>
            <WalkHints
              scrollProgress={scrollProgress}
              filmState={filmState}
              held={held}
              filmTime={telemetry.currentTime}
              filmDuration={telemetry.duration}
              hasLooked={hasLooked}
              onSkipFilm={handleFilmEnd}
            />
            <div
              ref={walkRef}
              aria-hidden="true"
              className="pointer-events-none relative z-10 w-full"
              style={{ height: `${spacerVh}vh` }}
            />
          </>
        )}
      </div>
    </TooltipProvider>
  )
}

export default App
