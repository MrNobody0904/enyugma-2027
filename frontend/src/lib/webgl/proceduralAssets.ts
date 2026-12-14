/**
 * Renders a time-scrubbable warm amber-gold courtyard light sequence onto a 2D canvas.
 * Used seamlessly as a procedural fallback stream if an external MP4 is offline.
 */
export function renderProceduralVideoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  normalizedTime: number
) {
  const t = Math.max(0, Math.min(1, normalizedTime))
  const angle = t * Math.PI * 2

  const skyGrad = ctx.createLinearGradient(0, 0, 0, height)
  const rTop = Math.round(32 + Math.sin(t * Math.PI) * 64)
  const gTop = Math.round(22 + Math.sin(t * Math.PI) * 42)
  const bTop = Math.round(16 + Math.cos(t * Math.PI) * 20)
  skyGrad.addColorStop(0, `rgb(${rTop}, ${gTop}, ${bTop})`)
  skyGrad.addColorStop(0.55, "#231914")
  skyGrad.addColorStop(1, "#0f0a07")
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, width, height)

  // Glowing amber stage arc sweeping across time
  const sunX = width * (0.24 + t * 0.52)
  const sunY = height * (0.36 - Math.sin(t * Math.PI) * 0.08)
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, width * 0.45)
  sunGlow.addColorStop(0, "rgba(255, 214, 130, 0.88)")
  sunGlow.addColorStop(0.35, "rgba(217, 134, 52, 0.36)")
  sunGlow.addColorStop(1, "rgba(24, 15, 10, 0)")
  ctx.fillStyle = sunGlow
  ctx.fillRect(0, 0, width, height)

  // Animated light ribbons across the courtyard floor
  for (let i = 0; i < 48; i++) {
    const row = (i / 48) * height * 0.54 + height * 0.44
    const waveOffset = Math.sin(angle * 2 + i * 0.65) * 42
    const x = ((i * 79) % width) + waveOffset
    const w = 48 + ((i * 19) % 76)
    ctx.fillStyle =
      i % 3 === 0
        ? "rgba(245, 185, 92, 0.25)"
        : "rgba(134, 96, 58, 0.22)"
    ctx.beginPath()
    ctx.ellipse(x, row, w, 5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}
