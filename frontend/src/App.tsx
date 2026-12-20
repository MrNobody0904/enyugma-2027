import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import Lenis from "lenis"
import { VIDEO_REELS, type VideoReel, FEST_EVENTS } from "@/data/exhibition"
import {
  PAST_EVENT_PAINTINGS,
  type PastEventPainting,
} from "@/data/pastEventPaintings"
import { SanctuaryAudio } from "@/lib/audio"
// import {
//   SanctuaryCanvas,
//   type GatePhase,
//   type VideoTelemetry,
// } from "@/components/SanctuaryCanvas"

import type { GatePhase, VideoTelemetry } from "@/components/SanctuaryCanvas"

const SanctuaryCanvas = lazy(() =>
  import("@/components/SanctuaryCanvas").then((mod) => ({
    default: mod.SanctuaryCanvas,
  }))
)

import { GateOverlay } from "@/components/GateOverlay"
import { AlleyIntroTexts } from "@/components/AlleyIntroTexts"
import { VideoPlaybackHUD } from "@/components/VideoPlaybackHUD"
import { SanctuaryPreloader } from "@/components/SanctuaryLoader"
import {
  EventPosterCarousel,
  type FramedEventPoster,
} from "@/components/eventpage"
import { TooltipProvider } from "@/components/ui/tooltip"
import { TeamPage } from "./components/teampage"

const PLAYBACK_RATES = [0.5, 1, 1.5]
const FILM_SCROLL_START = 0.12
const FILM_SCROLL_END = 0.76
const PAPER_BURN_END = 0.96

function toFilmProgress(scrollProgress: number): number {
  return Math.max(
    0,
    Math.min(
      1,
      (scrollProgress - FILM_SCROLL_START) / (FILM_SCROLL_END - FILM_SCROLL_START)
    )
  )
}

function toScrollProgress(filmProgress: number): number {
  return (
    FILM_SCROLL_START +
    Math.max(0, Math.min(1, filmProgress)) * (FILM_SCROLL_END - FILM_SCROLL_START)
  )
}

export function App() {
  const [gatePhase, setGatePhase] = useState<GatePhase>("closed")
  const [showEventPage, setShowEventPage] = useState(false)
  const [showTeamPage, setShowTeamPage] = useState(false)
  const [isLoaderMounted, setIsLoaderMounted] = useState(true)
  const [loadingProgress, setLoadingProgress] = useState(0)
  const [forceReady, setForceReady] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [filmProgress, setFilmProgress] = useState(0)
  const [activeReel, setActiveReel] = useState<VideoReel>(VIDEO_REELS[0])
  const [paintings] = useState<PastEventPainting[]>(PAST_EVENT_PAINTINGS)
  const [isAutoPlaying, setIsAutoPlaying] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isMuted, setIsMuted] = useState(true)
  const [cinemaFocus, setCinemaFocus] = useState(false)
  const [telemetry, setTelemetry] = useState<VideoTelemetry>({
    currentTime: 0,
    duration: 24,
    isReady: false,
    usingProceduralFallback: false,
  })

  const scrollProgressRef = useRef(0)
  const filmProgressRef = useRef(0)
  const seekRequestRef = useRef<number | null>(null)
  const lenisRef = useRef<Lenis | null>(null)
  const audioRef = useRef<SanctuaryAudio | null>(null)
  const syncingScrollFromVideoRef = useRef(false)

  const sceneReady = telemetry.isReady || forceReady
  const effectiveProgress = sceneReady ? 100 : loadingProgress
  const statusLabel =
    effectiveProgress < 35
      ? "Preparing Haveli Threshold"
      : effectiveProgress < 75
        ? "Assembling Sanctuary Alley"
        : effectiveProgress < 100
          ? "Buffering Exhibition Reel"
          : "Sanctuary Ready"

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
      filmProgressRef.current = 0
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
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll <= 0) return
      const nextScroll = Math.max(0, Math.min(1, window.scrollY / maxScroll))
      const nextFilm = toFilmProgress(nextScroll)
      scrollProgressRef.current = nextScroll
      filmProgressRef.current = nextFilm
      setScrollProgress(nextScroll)
      setFilmProgress(nextFilm)
      audioRef.current?.updateScrollDepth(nextScroll)

      if (nextScroll >= PAPER_BURN_END) {
        setIsAutoPlaying(false)
        setCinemaFocus(false)
        setShowEventPage(true)
      }
    }

    lenis.on("scroll", updateProgressFromScroll)

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    const handleManualScrollIntent = () => {
      if (!syncingScrollFromVideoRef.current) {
        setIsAutoPlaying((prev) => (prev ? false : prev))
      }
    }
    window.addEventListener("wheel", handleManualScrollIntent, { passive: true })
    window.addEventListener("touchstart", handleManualScrollIntent, {
      passive: true,
    })

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener("wheel", handleManualScrollIntent)
      window.removeEventListener("touchstart", handleManualScrollIntent)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [gatePhase, showEventPage, showTeamPage])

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
    filmProgressRef.current = 0
    setScrollProgress(0)
    setFilmProgress(0)
  }, [])

  const scrollToNormalized = useCallback(
    (normalizedScroll: number, immediate = false) => {
      const clampedScroll = Math.max(0, Math.min(1, normalizedScroll))
      const nextFilm = toFilmProgress(clampedScroll)
      scrollProgressRef.current = clampedScroll
      filmProgressRef.current = nextFilm
      setScrollProgress(clampedScroll)
      setFilmProgress(nextFilm)
      seekRequestRef.current = nextFilm
      audioRef.current?.updateScrollDepth(clampedScroll)

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll > 0) {
        const targetY = clampedScroll * maxScroll
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { immediate })
        } else {
          window.scrollTo({
            top: targetY,
            behavior: immediate ? "auto" : "smooth",
          })
        }
      }
    },
    []
  )

  const handleScrubFilm = useCallback(
    (normalizedFilm: number) => {
      setIsAutoPlaying(false)
      scrollToNormalized(toScrollProgress(normalizedFilm), true)
    },
    [scrollToNormalized]
  )

  const handleAutoPlayProgress = useCallback((normalizedFilm: number) => {
    const clampedFilm = Math.max(0, Math.min(1, normalizedFilm))
    const mappedScroll = toScrollProgress(clampedFilm)
    filmProgressRef.current = clampedFilm
    scrollProgressRef.current = mappedScroll
    setFilmProgress(clampedFilm)
    setScrollProgress(mappedScroll)
    audioRef.current?.updateScrollDepth(mappedScroll)

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight
    if (maxScroll > 0) {
      syncingScrollFromVideoRef.current = true
      const targetY = mappedScroll * maxScroll
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate: true })
      } else {
        window.scrollTo(0, targetY)
      }
      syncingScrollFromVideoRef.current = false
    }
  }, [])

  const handleOpenEvents = useCallback(() => {
    setIsAutoPlaying(false)
    setCinemaFocus(false)
    setShowTeamPage(false)
    setShowEventPage(true)
  }, [])

  const handleOpenTeam = useCallback(() => {
    setIsAutoPlaying(false)
    setCinemaFocus(false)
    setShowEventPage(false)
    setShowTeamPage(true)
  }, [])

  const handleReturnToGate = useCallback(() => {
    setShowEventPage(false)
    setShowTeamPage(false)
    setIsAutoPlaying(false)
    setCinemaFocus(false)
    scrollProgressRef.current = 0
    filmProgressRef.current = 0
    setScrollProgress(0)
    setFilmProgress(0)
    setGatePhase("closed")
  }, [])

  const handleCyclePlaybackRate = useCallback(() => {
    setPlaybackRate((prev) => {
      const idx = PLAYBACK_RATES.indexOf(prev)
      return PLAYBACK_RATES[(idx + 1) % PLAYBACK_RATES.length]
    })
  }, [])

  if (showTeamPage) {
    return (
      <main className="min-h-[100svh] w-full bg-[#050403] animate-in fade-in duration-700">
        <TeamPage
          onReturnToGate={handleReturnToGate}
          onOpenEvents={handleOpenEvents}
        />
      </main>
    )
  }

  if (showEventPage) {
    return (
      <main className="min-h-[100svh] w-full bg-[#050403] animate-in fade-in duration-700">
        <EventPosterCarousel
          events={framedEvents}
          onReturnToGate={handleReturnToGate}
        />
      </main>
    )
  }

  return (
    <TooltipProvider>
      <div className="relative min-h-[100svh] bg-[#0e0906] text-stone-100">
        {isLoaderMounted && (
          <SanctuaryPreloader
            progress={effectiveProgress}
            statusLabel={statusLabel}
            onComplete={handleLoaderComplete}
          />
        )}

        {/* <SanctuaryCanvas
          gatePhase={gatePhase}
          scrollProgressRef={scrollProgressRef}
          filmProgressRef={filmProgressRef}
          activeReel={activeReel}
          paintings={paintings}
          isAutoPlaying={isAutoPlaying}
          playbackRate={playbackRate}
          seekRequestRef={seekRequestRef}
          cinemaFocus={cinemaFocus}
          onGateOpened={handleGateOpened}
          onGateClosed={handleGateClosed}
          onTelemetry={setTelemetry}
          onAutoPlayProgress={handleAutoPlayProgress}
        /> */}
        <Suspense fallback={null}>
          <SanctuaryCanvas
            gatePhase={gatePhase}
            scrollProgressRef={scrollProgressRef}
            filmProgressRef={filmProgressRef}
            activeReel={activeReel}
            paintings={paintings}
            isAutoPlaying={isAutoPlaying}
            playbackRate={playbackRate}
            seekRequestRef={seekRequestRef}
            cinemaFocus={cinemaFocus}
            onGateOpened={handleGateOpened}
            onGateClosed={handleGateClosed}
            onTelemetry={setTelemetry}
            onAutoPlayProgress={handleAutoPlayProgress}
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
          isMuted={isMuted}
          onToggleSound={handleToggleSound}
          onReturnToGate={handleReturnToGate}
        />

        {gatePhase === "entered" && (
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-10 h-[620vh] w-full"
          />
        )}

        {/* <VideoPlaybackHUD
          visible={gatePhase === "entered"}
          scrollProgress={scrollProgress}
          filmProgress={filmProgress}
          telemetry={telemetry}
          activeReel={activeReel}
          isAutoPlaying={isAutoPlaying}
          playbackRate={playbackRate}
          isMuted={isMuted}
          cinemaFocus={cinemaFocus}
          onScrubFilm={handleScrubFilm}
          onToggleAutoPlay={() => {
            if (!isAutoPlaying && scrollProgress < FILM_SCROLL_START) {
              scrollToNormalized(FILM_SCROLL_START + 0.04, false)
            }
            setIsAutoPlaying((prev) => !prev)
          }}
          onCyclePlaybackRate={handleCyclePlaybackRate}
          onSelectReel={(reel) => {
            setActiveReel(reel)
            seekRequestRef.current = filmProgressRef.current
          }}
          onToggleMute={handleToggleSound}
          onToggleCinemaFocus={() => setCinemaFocus((prev) => !prev)}
          onJumpToHero={() => {
            setIsAutoPlaying(false)
            setCinemaFocus(false)
            scrollToNormalized(0, false)
          }}
          onRestartFilm={() => {
            setIsAutoPlaying(false)
            scrollToNormalized(FILM_SCROLL_START, false)
          }}
          onReturnToGate={handleReturnToGate}
        /> */}
      </div>
    </TooltipProvider>
  )
}

export default App
