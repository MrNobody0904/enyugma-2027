/**
 * Lets the visitor turn their head in the corridor without touching the scroll.
 *
 * Sideways gestures turn (mouse drag, finger swipe, trackpad swipe, arrow keys);
 * vertical ones are left to the browser, so walking always works. Walking also
 * eases the view back to straight ahead, so nobody ends up moving sideways.
 */

const MAX_YAW = 1.9
const MAX_PITCH = 0.32
/** How quickly walking recentres the view, per unit of scroll progress */
const RECENTRE = 26

const clamp = (v: number, limit: number) => Math.max(-limit, Math.min(limit, v))

export interface LookAround {
  /** Radians, positive to the left */
  readonly yaw: number
  /** Radians, positive upwards */
  readonly pitch: number
  readonly dragging: boolean
  update: (delta: number, walked: number) => void
  recentre: () => void
  dispose: () => void
}

export function createLookAround(
  surface: HTMLElement,
  isEnabled: () => boolean,
  onFirstLook: () => void,
  onLookAway: (away: boolean) => void
): LookAround {
  let yaw = 0
  let pitch = 0
  let targetYaw = 0
  let targetPitch = 0
  let hasLooked = false
  let isAway = false

  let pointerId: number | null = null
  let isMouse = false
  let turning = false
  let startX = 0
  let startY = 0
  let lastX = 0
  let lastY = 0
  let lastTime = 0
  let velocity = 0

  const turn = (dYaw: number, dPitch = 0) => {
    targetYaw = clamp(targetYaw + dYaw, MAX_YAW)
    targetPitch = clamp(targetPitch + dPitch, MAX_PITCH)
    if (!hasLooked && Math.abs(targetYaw) > 0.25) {
      hasLooked = true
      onFirstLook()
    }
  }

  // A swipe across a phone turns about 130 degrees; mouse drags stay finer
  const perPixel = () => Math.max(0.0034, 2.3 / window.innerWidth)

  const end = () => {
    if (turning && performance.now() - lastTime < 80) {
      turn(clamp(velocity * 0.16, 0.5))
    }
    pointerId = null
    turning = false
    surface.style.cursor = ""
  }

  const onDown = (e: PointerEvent) => {
    if (!isEnabled() || pointerId !== null || !e.isPrimary || e.button !== 0)
      return
    if (e.target instanceof Element && e.target.closest("button, a, header"))
      return
    pointerId = e.pointerId
    isMouse = e.pointerType === "mouse"
    turning = false
    velocity = 0
    startX = lastX = e.clientX
    startY = lastY = e.clientY
    lastTime = performance.now()
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return
    if (!turning) {
      const dx = Math.abs(e.clientX - startX)
      const dy = Math.abs(e.clientY - startY)
      // On touch, wait until the swipe is clearly sideways
      if (dx < 6 || (!isMouse && dx < dy * 1.2)) return
      turning = true
      lastX = e.clientX
      lastY = e.clientY
      surface.style.cursor = "grabbing"
      return
    }
    const now = performance.now()
    const k = perPixel()
    const dYaw = (e.clientX - lastX) * k
    turn(dYaw, isMouse ? (e.clientY - lastY) * k * 0.5 : 0)
    velocity =
      velocity * 0.6 + (dYaw / Math.max(0.008, (now - lastTime) / 1000)) * 0.4
    lastX = e.clientX
    lastY = e.clientY
    lastTime = now
  }

  const onUp = (e: PointerEvent) => {
    if (e.pointerId === pointerId) end()
  }

  const onWheel = (e: WheelEvent) => {
    if (!isEnabled() || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    turn(-e.deltaX * 0.0022)
  }

  const onKey = (e: KeyboardEvent) => {
    if (!isEnabled() || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === "ArrowLeft") turn(0.35)
    else if (e.key === "ArrowRight") turn(-0.35)
  }

  window.addEventListener("pointerdown", onDown)
  window.addEventListener("pointermove", onMove, { passive: true })
  window.addEventListener("pointerup", onUp)
  window.addEventListener("pointercancel", onUp)
  window.addEventListener("blur", end)
  window.addEventListener("wheel", onWheel, { passive: true })
  window.addEventListener("keydown", onKey)

  return {
    get yaw() {
      return yaw
    },
    get pitch() {
      return pitch
    },
    get dragging() {
      return turning
    },
    update: (delta, walked) => {
      if (!turning && walked > 0) {
        const keep = Math.exp(-walked * RECENTRE)
        targetYaw *= keep
        targetPitch *= keep
      }
      const ease = 1 - Math.exp(-delta * 11)
      yaw += (targetYaw - yaw) * ease
      pitch += (targetPitch - pitch) * ease
      // Two thresholds, so it cannot flicker at the boundary
      const away = Math.abs(targetYaw) > (isAway ? 0.2 : 0.35)
      if (away !== isAway) {
        isAway = away
        onLookAway(away)
      }
    },
    recentre: () => {
      targetYaw = 0
      targetPitch = 0
    },
    dispose: () => {
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
      window.removeEventListener("blur", end)
      window.removeEventListener("wheel", onWheel)
      window.removeEventListener("keydown", onKey)
    },
  }
}
