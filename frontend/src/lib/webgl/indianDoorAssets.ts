import * as THREE from "three"

/**
 * Generates paired color and bump CanvasTextures for one leaf of an
 * aged verdigris-teal carved Indian haveli door (matching the uploaded reference).
 */
export function createIndianDoorLeafTextures(side: "left" | "right"): {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  const w = 512
  const h = 1024

  const colorCanvas = document.createElement("canvas")
  colorCanvas.width = w
  colorCanvas.height = h
  const ctx = colorCanvas.getContext("2d")!

  const bumpCanvas = document.createElement("canvas")
  bumpCanvas.width = w
  bumpCanvas.height = h
  const bCtx = bumpCanvas.getContext("2d")!

  // 1. Base aged verdigris-teal painted wood
  const baseGrad = ctx.createLinearGradient(0, 0, w, h)
  baseGrad.addColorStop(0, "#31524b")
  baseGrad.addColorStop(0.45, "#2b4943")
  baseGrad.addColorStop(1, "#223b36")
  ctx.fillStyle = baseGrad
  ctx.fillRect(0, 0, w, h)

  bCtx.fillStyle = "#888888"
  bCtx.fillRect(0, 0, w, h)

  // Deterministic weathered wood grain + patina mottling
  let seed = side === "left" ? 104729 : 224737
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < 420; i++) {
    const x = rand() * w
    const y = rand() * h
    const gw = 2 + rand() * 5
    const gh = 28 + rand() * 140
    ctx.fillStyle =
      rand() > 0.5 ? "rgba(22, 36, 33, 0.22)" : "rgba(86, 126, 114, 0.14)"
    ctx.fillRect(x, y, gw, gh)

    bCtx.fillStyle =
      rand() > 0.5 ? "rgba(60, 60, 60, 0.25)" : "rgba(170, 170, 170, 0.2)"
    bCtx.fillRect(x, y, gw, gh)
  }

  // Subtle warm timber wear along edges
  for (let i = 0; i < 95; i++) {
    const x = rand() * w
    const y = rand() * h
    ctx.fillStyle = "rgba(116, 94, 65, 0.12)"
    ctx.fillRect(x, y, 8 + rand() * 24, 3 + rand() * 10)
  }

  // 2. Top Cusped Rajasthani / Mughal Arch Carving (top 31% of leaf)
  const archTop = 36
  const archBottom = 330
  const archLeft = 48
  const archRight = w - 48
  const archMidX = w / 2

  // Dark foliate carved spandrel background behind arch
  ctx.fillStyle = "#1b2e2a"
  ctx.fillRect(archLeft - 10, archTop, archRight - archLeft + 20, archBottom - archTop)
  bCtx.fillStyle = "#525252"
  bCtx.fillRect(archLeft - 10, archTop, archRight - archLeft + 20, archBottom - archTop)

  // Carved spandrel scroll details
  for (let i = 0; i < 36; i++) {
    const sx = archLeft + rand() * (archRight - archLeft)
    const sy = archTop + rand() * 90
    ctx.strokeStyle = "rgba(130, 158, 146, 0.28)"
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.arc(sx, sy, 6 + rand() * 12, 0, Math.PI * 1.4)
    ctx.stroke()

    bCtx.strokeStyle = "rgba(220, 220, 220, 0.35)"
    bCtx.lineWidth = 3
    bCtx.beginPath()
    bCtx.arc(sx, sy, 6 + rand() * 12, 0, Math.PI * 1.4)
    bCtx.stroke()
  }

  // Draw 5-lobed cusped arch opening inside the carved frame
  const drawCuspedArch = (targetCtx: CanvasRenderingContext2D, inset: number) => {
    const l = archLeft + inset
    const r = archRight - inset
    const b = archBottom - inset * 0.4
    const peakY = archTop + 42 + inset
    const springY = archTop + 165

    targetCtx.beginPath()
    targetCtx.moveTo(l, b)
    targetCtx.lineTo(l, springY)
    targetCtx.quadraticCurveTo(l + 18, springY - 38, l + 46, springY - 46)
    targetCtx.quadraticCurveTo(l + 68, springY - 84, l + 106, springY - 92)
    targetCtx.quadraticCurveTo(archMidX - 24, peakY + 8, archMidX, peakY)
    targetCtx.quadraticCurveTo(archMidX + 24, peakY + 8, r - 106, springY - 92)
    targetCtx.quadraticCurveTo(r - 68, springY - 84, r - 46, springY - 46)
    targetCtx.quadraticCurveTo(r - 18, springY - 38, r, springY)
    targetCtx.lineTo(r, b)
    targetCtx.closePath()
  }

  // Outer carved molding ring of cusped arch
  drawCuspedArch(ctx, 4)
  ctx.fillStyle = "#355850"
  ctx.fill()
  ctx.lineWidth = 8
  ctx.strokeStyle = "#182925"
  ctx.stroke()

  drawCuspedArch(bCtx, 4)
  bCtx.fillStyle = "#b8b8b8"
  bCtx.fill()
  bCtx.lineWidth = 9
  bCtx.strokeStyle = "#2b2b2b"
  bCtx.stroke()

  // Recessed inner teal panel of cusped arch
  drawCuspedArch(ctx, 22)
  const innerArchGrad = ctx.createLinearGradient(0, archTop + 40, 0, archBottom)
  innerArchGrad.addColorStop(0, "#243e39")
  innerArchGrad.addColorStop(1, "#32544d")
  ctx.fillStyle = innerArchGrad
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = "#486e65"
  ctx.stroke()

  drawCuspedArch(bCtx, 22)
  bCtx.fillStyle = "#6c6c6c"
  bCtx.fill()

  // 3. Lower 4 rows x 2 columns of coffered recessed panels
  const gridTop = 360
  const gridBottom = h - 42
  const cols = 2
  const rows = 4
  const padX = 46
  const gapX = 28
  const gapY = 24
  const cellW = (w - padX * 2 - gapX) / cols
  const cellH = (gridBottom - gridTop - gapY * (rows - 1)) / rows

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = padX + c * (cellW + gapX)
      const y = gridTop + r * (cellH + gapY)

      // Outer dark shadow bevel
      ctx.fillStyle = "#172724"
      ctx.fillRect(x, y, cellW, cellH)
      bCtx.fillStyle = "#383838"
      bCtx.fillRect(x, y, cellW, cellH)

      // Raised bevel inner highlight
      ctx.fillStyle = "#40655c"
      ctx.fillRect(x + 7, y + 7, cellW - 14, cellH - 14)
      bCtx.fillStyle = "#b0b0b0"
      bCtx.fillRect(x + 7, y + 7, cellW - 14, cellH - 14)

      // Deep recessed square field
      const cellGrad = ctx.createLinearGradient(x, y, x + cellW, y + cellH)
      cellGrad.addColorStop(0, "#25403a")
      cellGrad.addColorStop(1, "#32534b")
      ctx.fillStyle = cellGrad
      ctx.fillRect(x + 15, y + 15, cellW - 30, cellH - 30)

      bCtx.fillStyle = "#626262"
      bCtx.fillRect(x + 15, y + 15, cellW - 30, cellH - 30)
    }
  }

  // Outer door frame rails & center meeting stile
  ctx.strokeStyle = "#152320"
  ctx.lineWidth = 10
  ctx.strokeRect(5, 5, w - 10, h - 10)

  // Small iron/brass stud shadows along horizontal rails
  for (let r = 0; r <= rows; r++) {
    const ry = gridTop - 12 + r * (cellH + gapY)
    for (let sx = 32; sx <= w - 32; sx += 44) {
      ctx.fillStyle = "#6c5634"
      ctx.beginPath()
      ctx.arc(sx, ry, 3.5, 0, Math.PI * 2)
      ctx.fill()

      bCtx.fillStyle = "#e6e6e6"
      bCtx.beginPath()
      bCtx.arc(sx, ry, 4, 0, Math.PI * 2)
      bCtx.fill()
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  const bumpMap = new THREE.CanvasTexture(bumpCanvas)

  return { map, bumpMap }
}

/**
 * Generates warm distressed lime-plaster / sandstone stucco texture
 * for the surrounding old Indian doorway alcove.
 */
export function createPlasterWallTexture(): {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  const w = 1024
  const h = 1024
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!

  const bc = document.createElement("canvas")
  bc.width = w
  bc.height = h
  const bCtx = bc.getContext("2d")!

  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, "#b89b78")
  grad.addColorStop(0.5, "#9c7e5d")
  grad.addColorStop(1, "#7b6043")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  bCtx.fillStyle = "#808080"
  bCtx.fillRect(0, 0, w, h)

  let seed = 88213
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < 1100; i++) {
    const x = rand() * w
    const y = rand() * h
    const r = 8 + rand() * 52
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(222, 198, 162, ${0.03 + rand() * 0.06})`
        : `rgba(82, 58, 36, ${0.04 + rand() * 0.07})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()

    bCtx.fillStyle =
      rand() > 0.5 ? "rgba(210, 210, 210, 0.08)" : "rgba(45, 45, 45, 0.08)"
    bCtx.beginPath()
    bCtx.arc(x, y, r * 0.7, 0, Math.PI * 2)
    bCtx.fill()
  }

  const map = new THREE.CanvasTexture(c)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping

  const bumpMap = new THREE.CanvasTexture(bc)
  bumpMap.wrapS = THREE.RepeatWrapping
  bumpMap.wrapT = THREE.RepeatWrapping

  return { map, bumpMap }
}

/**
 * Generates a woven neutral heritage kilim/jute runner rug texture
 * leading up to the carved Indian door threshold.
 */
export function createRunnerRugTexture(): THREE.CanvasTexture {
  const w = 512
  const h = 1024
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!

  ctx.fillStyle = "#b59b7d"
  ctx.fillRect(0, 0, w, h)

  // Woven horizontal fibers
  for (let y = 0; y < h; y += 4) {
    ctx.fillStyle =
      y % 8 === 0 ? "rgba(235, 216, 188, 0.25)" : "rgba(110, 86, 62, 0.18)"
    ctx.fillRect(0, y, w, 2)
  }

  // Subtle geometric border
  ctx.strokeStyle = "#7a5d41"
  ctx.lineWidth = 14
  ctx.strokeRect(24, 24, w - 48, h - 48)

  ctx.strokeStyle = "#d9c2a3"
  ctx.lineWidth = 4
  ctx.strokeRect(42, 42, w - 84, h - 84)

  // Subtle diamond motif down center
  ctx.strokeStyle = "rgba(122, 93, 65, 0.24)"
  ctx.lineWidth = 3
  for (let y = 120; y < h - 100; y += 160) {
    ctx.beginPath()
    ctx.moveTo(w / 2, y - 48)
    ctx.lineTo(w / 2 + 64, y)
    ctx.lineTo(w / 2, y + 48)
    ctx.lineTo(w / 2 - 64, y)
    ctx.closePath()
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
