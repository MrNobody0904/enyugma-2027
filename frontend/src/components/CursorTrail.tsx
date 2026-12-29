import { useEffect, useRef } from "react"

const tokens = ["ऐ", "N", "यु", "ग", "M", "A", "ENYUGMA", "✦", "❖"]

const MAX_PARTICLES = 20
const MIN_SPAWN_DIST = 28
const MIN_SPAWN_INTERVAL_MS = 45
const MIN_LIFE_MS = 800
const MAX_LIFE_MS = 1200

const PALETTE = [
  { color: "#f9e9c0", shadow: "2px 2px 0 #35090f" }, // warm cream
  { color: "#f9e9c0", shadow: "2px 2px 0 #5a1420" }, // warm cream
  { color: "#f2b021", shadow: "2px 2px 0 #5a1420" }, // saffron
  { color: "#f2b021", shadow: "2px 2px 0 #35090f" }, // saffron
  { color: "#d0902c", shadow: "2px 2px 0 #35090f" }, // muted gold
  { color: "#5a1420", shadow: "1px 1px 0 #f9e9c0" }, // deep maroon
] as const

type TokenKind = "word" | "ornament" | "glyph"

interface Particle {
  el: HTMLSpanElement
  active: boolean
  token: string
  kind: TokenKind | ""
  swatchIdx: number
  bornAt: number
  life: number
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  vrot: number
  scale: number
  peakOpacity: number
  swayAmp: number
  swayFreq: number
  swayPhase: number
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

export function CursorTrail() {
  const layerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const layer = layerRef.current
    if (!layer) return

    const finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)")
    const reducedMotionMq = window.matchMedia("(prefers-reduced-motion: reduce)")

    // Lazy-allocated pool: zero extra DOM nodes or GPU layers until the mouse actually moves
    let pool: Particle[] | null = null
    const ensurePool = (): Particle[] => {
      if (pool) return pool
      pool = Array.from({ length: MAX_PARTICLES }, () => {
        const el = document.createElement("span")
        el.style.position = "fixed"
        el.style.left = "0"
        el.style.top = "0"
        el.style.opacity = "0"
        el.style.visibility = "hidden"
        el.style.lineHeight = "1"
        el.style.whiteSpace = "nowrap"
        el.style.transform = "translate3d(-100px, -100px, 0)"
        layer.appendChild(el)
        return {
          el,
          active: false,
          token: "",
          kind: "",
          swatchIdx: -1,
          bornAt: 0,
          life: MIN_LIFE_MS,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          rot: 0,
          vrot: 0,
          scale: 1,
          peakOpacity: 0.9,
          swayAmp: 0,
          swayFreq: 1,
          swayPhase: 0,
        }
      })
      return pool
    }

    let nextIndex = 0
    let rafId = 0
    let lastSpawnX: number | null = null
    let lastSpawnY: number | null = null
    let lastSpawnTime = 0
    let lastTokenIndex = -1
    let enabled = false

    const resetAll = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId)
        rafId = 0
      }
      if (pool) {
        for (const p of pool) {
          if (p.active) {
            p.active = false
            p.el.style.opacity = "0"
            p.el.style.visibility = "hidden"
            p.el.style.willChange = "auto"
          }
        }
      }
      lastSpawnX = null
      lastSpawnY = null
    }

    const tick = (now: number) => {
      if (!pool) {
        rafId = 0
        return
      }
      let alive = false

      for (const p of pool) {
        if (!p.active) continue

        const age = now - p.bornAt
        if (age >= p.life) {
          p.active = false
          p.el.style.opacity = "0"
          p.el.style.visibility = "hidden"
          p.el.style.willChange = "auto"
          continue
        }

        alive = true
        const t = age / p.life
        const sec = age * 0.001

        // Smooth pop-in (0..0.16), gentle hold, then smooth fade-out (0.34..1)
        let opacity: number
        let scaleFactor: number
        if (t < 0.16) {
          const e = easeOutCubic(t / 0.16)
          opacity = p.peakOpacity * e
          scaleFactor = 0.42 + 0.58 * e
        } else {
          const fadeT = Math.max(0, (t - 0.3) / 0.7)
          opacity = p.peakOpacity * (1 - fadeT * fadeT)
          scaleFactor = 1 - (t - 0.16) * 0.16
        }

        const driftX = p.vx * sec + Math.sin(sec * p.swayFreq + p.swayPhase) * p.swayAmp
        const driftY = p.vy * sec - t * t * 14
        const rot = p.rot + p.vrot * sec

        p.el.style.opacity = opacity.toFixed(3)
        p.el.style.transform = `translate3d(${(p.x + driftX).toFixed(1)}px, ${(p.y + driftY).toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(${(p.scale * scaleFactor).toFixed(3)})`
      }

      rafId = alive ? window.requestAnimationFrame(tick) : 0
    }

    const spawn = (x: number, y: number, dx: number, dy: number, now: number) => {
      const items = ensurePool()
      const p = items[nextIndex]
      nextIndex = (nextIndex + 1) % MAX_PARTICLES

      // Avoid repeating the exact same token back-to-back
      let tokenIdx = Math.floor(Math.random() * tokens.length)
      if (tokens.length > 1 && tokenIdx === lastTokenIndex) {
        tokenIdx = (tokenIdx + 1) % tokens.length
      }
      lastTokenIndex = tokenIdx
      const token = tokens[tokenIdx]
      const swatchIdx = Math.floor(Math.random() * PALETTE.length)
      const isWord = token === "ENYUGMA"
      const isOrnament = token === "✦" || token === "❖"
      const kind: TokenKind = isWord ? "word" : isOrnament ? "ornament" : "glyph"

      // Skip redundant DOM/style mutations when a recycled slot already matches
      if (p.token !== token) {
        p.token = token
        p.el.textContent = token
      }
      if (p.swatchIdx !== swatchIdx) {
        p.swatchIdx = swatchIdx
        const swatch = PALETTE[swatchIdx]
        p.el.style.color = swatch.color
        p.el.style.textShadow = swatch.shadow
      }
      if (p.kind !== kind) {
        p.kind = kind
        p.el.style.fontFamily = isOrnament
          ? "var(--font-sans)"
          : "var(--font-heading)"
        p.el.style.fontSize = isWord ? "13px" : isOrnament ? "16px" : "24px"
        p.el.style.letterSpacing = isWord ? "0.14em" : "0"
      }

      p.active = true
      p.bornAt = now
      p.life = rand(MIN_LIFE_MS, MAX_LIFE_MS)
      p.x = x + rand(-10, 10)
      p.y = y + rand(-10, 10)
      p.vx = Math.max(-28, Math.min(28, dx * 0.45)) + rand(-12, 12)
      p.vy = Math.max(-18, Math.min(14, dy * 0.2)) - rand(22, 48)
      p.rot = rand(-20, 20)
      p.vrot = rand(-28, 28)
      p.scale = isWord ? rand(0.84, 1.12) : rand(0.76, 1.28)
      p.peakOpacity = rand(0.62, 0.94)
      p.swayAmp = rand(3, 10)
      p.swayFreq = rand(2.2, 4.2)
      p.swayPhase = rand(0, Math.PI * 2)

      // Promote to GPU layer only while active and hide until first tick
      p.el.style.willChange = "transform, opacity"
      p.el.style.visibility = "visible"
      p.el.style.opacity = "0"
      p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${p.rot.toFixed(1)}deg) scale(${(p.scale * 0.42).toFixed(3)})`

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!enabled || e.pointerType !== "mouse") return
      const now = performance.now()

      if (lastSpawnX === null || lastSpawnY === null) {
        lastSpawnX = e.clientX
        lastSpawnY = e.clientY
        lastSpawnTime = now
        return
      }

      const dx = e.clientX - lastSpawnX
      const dy = e.clientY - lastSpawnY
      const dist = Math.hypot(dx, dy)

      if (dist < MIN_SPAWN_DIST || now - lastSpawnTime < MIN_SPAWN_INTERVAL_MS) {
        return
      }

      spawn(e.clientX, e.clientY, dx, dy, now)
      lastSpawnX = e.clientX
      lastSpawnY = e.clientY
      lastSpawnTime = now
    }

    const onPointerLeave = () => {
      lastSpawnX = null
      lastSpawnY = null
    }

    const onVisibilityChange = () => {
      if (document.hidden) resetAll()
    }

    const syncEnabled = () => {
      const next = finePointerMq.matches && !reducedMotionMq.matches
      if (next === enabled) return
      enabled = next
      if (enabled) {
        window.addEventListener("pointermove", onPointerMove, { passive: true })
        document.addEventListener("pointerleave", onPointerLeave)
        document.addEventListener("visibilitychange", onVisibilityChange)
      } else {
        window.removeEventListener("pointermove", onPointerMove)
        document.removeEventListener("pointerleave", onPointerLeave)
        document.removeEventListener("visibilitychange", onVisibilityChange)
        resetAll()
      }
    }

    syncEnabled()
    finePointerMq.addEventListener("change", syncEnabled)
    reducedMotionMq.addEventListener("change", syncEnabled)

    return () => {
      finePointerMq.removeEventListener("change", syncEnabled)
      reducedMotionMq.removeEventListener("change", syncEnabled)
      window.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("pointerleave", onPointerLeave)
      document.removeEventListener("visibilitychange", onVisibilityChange)
      resetAll()
      layer.textContent = ""
    }
  }, [])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden select-none [contain:layout_style_paint]"
    />
  )
}
