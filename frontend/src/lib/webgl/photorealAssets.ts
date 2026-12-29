import * as THREE from "three"
import { createIndianDoorLeafTextures } from "@/lib/webgl/indianDoorAssets"

export interface PBRTextureSet {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
  roughnessMap: THREE.CanvasTexture
}

let doorImagePromise: Promise<HTMLImageElement> | null = null

function loadDoorImage(): Promise<HTMLImageElement> {
  if (!doorImagePromise) {
    doorImagePromise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = "anonymous"
      img.onload = () => resolve(img)
      img.onerror = (err) => {
        doorImagePromise = null
        reject(err)
      }
      img.src = "/assets/indian-door.jpg"
    })
  }
  return doorImagePromise
}

/**
 * Crops the exact left or right carved Indian door leaf from `/assets/indian-door.jpg`
 * and derives pixel-aligned bump & roughness maps so real 3D lighting and brass
 * reflections interact directly with the photograph.
 */
export function loadPhotoDoorLeafTextures(side: "left" | "right"): PBRTextureSet {
  const w = 512
  const h = 1024

  // Start immediately with procedural textures so first frame is never blank
  const fallback = createIndianDoorLeafTextures(side)
  const colorCanvas = document.createElement("canvas")
  colorCanvas.width = w
  colorCanvas.height = h
  const ctx = colorCanvas.getContext("2d")!
  ctx.drawImage(fallback.map.image as HTMLCanvasElement, 0, 0, w, h)

  const bumpCanvas = document.createElement("canvas")
  bumpCanvas.width = w
  bumpCanvas.height = h
  const bCtx = bumpCanvas.getContext("2d")!
  bCtx.drawImage(fallback.bumpMap.image as HTMLCanvasElement, 0, 0, w, h)

  const roughCanvas = document.createElement("canvas")
  roughCanvas.width = w
  roughCanvas.height = h
  const rCtx = roughCanvas.getContext("2d")!
  rCtx.fillStyle = "#9e9e9e"
  rCtx.fillRect(0, 0, w, h)

  fallback.map.dispose()
  fallback.bumpMap.dispose()

  const map = new THREE.CanvasTexture(colorCanvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.anisotropy = 8

  const roughnessMap = new THREE.CanvasTexture(roughCanvas)
  roughnessMap.anisotropy = 8

  loadDoorImage()
    .then((img) => {
      // Verified pixel bounds inside 1024x1536 /assets/indian-door.jpg
      const sx = side === "left" ? 64 : 520
      const sy = 128
      const sw = side === "left" ? 448 : 440
      const sh = 1352

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
      const imgData = ctx.getImageData(0, 0, w, h)
      const bumpData = bCtx.createImageData(w, h)
      const roughData = rCtx.createImageData(w, h)

      for (let i = 0; i < imgData.data.length; i += 4) {
        const r = imgData.data[i]
        const g = imgData.data[i + 1]
        const b = imgData.data[i + 2]
        const luma = 0.299 * r + 0.587 * g + 0.114 * b

        // Warm brass highlights (high R+G vs B) get raised bump & low roughness (shiny brass)
        const warmth = Math.max(0, (r + g) * 0.5 - b)
        const isBrass = warmth > 32 && luma > 105

        const bumpVal = Math.max(
          0,
          Math.min(255, Math.round(luma * 1.15 + (isBrass ? 55 : 0)))
        )
        const roughVal = isBrass
          ? 48
          : Math.max(120, Math.min(235, Math.round(220 - luma * 0.45)))

        bumpData.data[i] = bumpVal
        bumpData.data[i + 1] = bumpVal
        bumpData.data[i + 2] = bumpVal
        bumpData.data[i + 3] = 255

        roughData.data[i] = roughVal
        roughData.data[i + 1] = roughVal
        roughData.data[i + 2] = roughVal
        roughData.data[i + 3] = 255
      }

      bCtx.putImageData(bumpData, 0, 0)
      rCtx.putImageData(roughData, 0, 0)

      map.needsUpdate = true
      bumpMap.needsUpdate = true
      roughnessMap.needsUpdate = true
    })
    .catch(() => {
      // Keep procedural fallback textures if door photograph fails to load
    })

  return { map, bumpMap, roughnessMap }
}

/**
 * Generates high-detail photorealistic weathered medieval masonry & sandstone
 * PBR maps (map, bumpMap, roughnessMap) for pillars, arches, and alley walls.
 */
export function createMedievalStoneTextures(
  repeatX = 2,
  repeatY = 2
): PBRTextureSet {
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

  const rc = document.createElement("canvas")
  rc.width = w
  rc.height = h
  const rCtx = rc.getContext("2d")!

  // Deep dark mortar base
  ctx.fillStyle = "#2b221a"
  ctx.fillRect(0, 0, w, h)
  bCtx.fillStyle = "#262626"
  bCtx.fillRect(0, 0, w, h)
  rCtx.fillStyle = "#e6e6e6"
  rCtx.fillRect(0, 0, w, h)

  let seed = 41943
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  const rows = 8
  const rowH = h / rows
  const mortar = 7

  for (let r = 0; r < rows; r++) {
    const cols = 4 + (r % 2)
    const offset = r % 2 === 1 ? w / (cols * 2) : 0
    const colW = w / cols

    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset + mortar / 2
      const y = r * rowH + mortar / 2
      const bw = colW - mortar
      const bh = rowH - mortar

      const tone = 78 + Math.floor(rand() * 44)
      const warmR = Math.min(255, tone + 28)
      const warmG = Math.min(255, tone + 12)
      const warmB = Math.max(0, tone - 8)

      const grad = ctx.createLinearGradient(x, y, x + bw, y + bh)
      grad.addColorStop(0, `rgb(${warmR + 12}, ${warmG + 10}, ${warmB + 6})`)
      grad.addColorStop(1, `rgb(${warmR - 14}, ${warmG - 12}, ${warmB - 10})`)
      ctx.fillStyle = grad
      ctx.fillRect(x, y, bw, bh)

      const bTone = 145 + Math.floor(rand() * 55)
      bCtx.fillStyle = `rgb(${bTone}, ${bTone}, ${bTone})`
      bCtx.fillRect(x + 2, y + 2, bw - 4, bh - 4)

      const rTone = 165 + Math.floor(rand() * 55)
      rCtx.fillStyle = `rgb(${rTone}, ${rTone}, ${rTone})`
      rCtx.fillRect(x, y, bw, bh)

      // Fine mineral pitting & soot streaks on each stone block
      for (let p = 0; p < 55; p++) {
        const px = x + rand() * bw
        const py = y + rand() * bh
        const pr = 1.5 + rand() * 8
        ctx.fillStyle =
          rand() > 0.48
            ? `rgba(28, 20, 14, ${0.06 + rand() * 0.14})`
            : `rgba(218, 188, 148, ${0.04 + rand() * 0.08})`
        ctx.beginPath()
        ctx.arc(px, py, pr, 0, Math.PI * 2)
        ctx.fill()

        bCtx.fillStyle =
          rand() > 0.5 ? "rgba(40,40,40,0.22)" : "rgba(230,230,230,0.14)"
        bCtx.beginPath()
        bCtx.arc(px, py, pr * 0.85, 0, Math.PI * 2)
        bCtx.fill()
      }
    }
  }

  const configure = <T extends THREE.Texture>(tex: T, isSRGB: boolean): T => {
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
    tex.anisotropy = 8
    return tex
  }

  return {
    map: configure(new THREE.CanvasTexture(c), true),
    bumpMap: configure(new THREE.CanvasTexture(bc), false),
    roughnessMap: configure(new THREE.CanvasTexture(rc), false),
  }
}

/**
 * Generates wet medieval cobblestone street textures with damp reflective puddles
 * in recessed crevices so torchlight reflects naturally down the alley.
 */
export function createCobblestoneFloorTextures(
  repeatX = 3,
  repeatY = 12
): PBRTextureSet {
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

  const rc = document.createElement("canvas")
  rc.width = w
  rc.height = h
  const rCtx = rc.getContext("2d")!

  // Damp glossy dark mortar base
  ctx.fillStyle = "#191410"
  ctx.fillRect(0, 0, w, h)
  bCtx.fillStyle = "#222222"
  bCtx.fillRect(0, 0, w, h)
  rCtx.fillStyle = "#363636" // Glossy wet mortar crevices
  rCtx.fillRect(0, 0, w, h)

  let seed = 73121
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  const rows = 14
  const cols = 10
  const cellW = w / cols
  const cellH = h / rows

  for (let r = 0; r < rows; r++) {
    const stagger = (r % 2) * (cellW * 0.5)
    for (let col = -1; col <= cols; col++) {
      const cx = col * cellW + stagger + cellW * 0.5 + (rand() - 0.5) * 10
      const cy = r * cellH + cellH * 0.5 + (rand() - 0.5) * 8
      const rx = cellW * (0.37 + rand() * 0.08)
      const ry = cellH * (0.36 + rand() * 0.08)
      const rot = (rand() - 0.5) * 0.25

      const base = 52 + Math.floor(rand() * 34)
      const stoneGrad = ctx.createRadialGradient(
        cx - rx * 0.2,
        cy - ry * 0.2,
        4,
        cx,
        cy,
        Math.max(rx, ry)
      )
      stoneGrad.addColorStop(0, `rgb(${base + 24}, ${base + 16}, ${base + 8})`)
      stoneGrad.addColorStop(1, `rgb(${base - 12}, ${base - 14}, ${base - 16})`)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rot)
      ctx.fillStyle = stoneGrad
      ctx.beginPath()
      ctx.roundRect(-rx, -ry, rx * 2, ry * 2, 16)
      ctx.fill()
      ctx.restore()

      bCtx.save()
      bCtx.translate(cx, cy)
      bCtx.rotate(rot)
      const bGrad = bCtx.createRadialGradient(0, 0, 2, 0, 0, Math.max(rx, ry))
      bGrad.addColorStop(0, "#eaeaea")
      bGrad.addColorStop(0.75, "#b2b2b2")
      bGrad.addColorStop(1, "#404040")
      bCtx.fillStyle = bGrad
      bCtx.beginPath()
      bCtx.roundRect(-rx, -ry, rx * 2, ry * 2, 16)
      bCtx.fill()
      bCtx.restore()

      // Stone tops are slightly worn smooth (medium roughness), damp patches lower
      const roughVal = 95 + Math.floor(rand() * 90)
      rCtx.save()
      rCtx.translate(cx, cy)
      rCtx.rotate(rot)
      rCtx.fillStyle = `rgb(${roughVal}, ${roughVal}, ${roughVal})`
      rCtx.beginPath()
      rCtx.roundRect(-rx * 0.9, -ry * 0.9, rx * 1.8, ry * 1.8, 14)
      rCtx.fill()
      rCtx.restore()
    }
  }

  const configure = <T extends THREE.Texture>(tex: T, isSRGB: boolean): T => {
    if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(repeatX, repeatY)
    tex.anisotropy = 8
    return tex
  }

  return {
    map: configure(new THREE.CanvasTexture(c), true),
    bumpMap: configure(new THREE.CanvasTexture(bc), false),
    roughnessMap: configure(new THREE.CanvasTexture(rc), false),
  }
}

/**
 * Generates a museum-lit blank raw linen canvas texture for dynamic
 * past-event portrait slots before images are supplied.
 */
export function createBlankPortraitCanvasTexture(
  slotLabel: string
): THREE.CanvasTexture {
  const w = 512
  const h = 680
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!

  // Warm museum primed linen gradient
  const grad = ctx.createRadialGradient(w / 2, h * 0.42, 30, w / 2, h / 2, h * 0.65)
  grad.addColorStop(0, "#2c241d")
  grad.addColorStop(0.65, "#211b15")
  grad.addColorStop(1, "#16110d")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Subtle woven linen grain
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = "rgba(255, 232, 195, 0.025)"
    ctx.fillRect(0, y, w, 1)
  }
  for (let x = 0; x < w; x += 3) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.06)"
    ctx.fillRect(x, 0, 1, h)
  }

  // Subtle inner stretcher bar shadow & hairline border
  ctx.strokeStyle = "rgba(217, 169, 84, 0.28)"
  ctx.lineWidth = 2
  ctx.strokeRect(26, 26, w - 52, h - 52)

  // Minimal museum slot index watermark
  ctx.fillStyle = "rgba(217, 169, 84, 0.38)"
  ctx.font = "500 18px serif"
  ctx.textAlign = "center"
  ctx.fillText(slotLabel.toUpperCase(), w / 2, h / 2 - 6)

  ctx.fillStyle = "rgba(214, 198, 174, 0.25)"
  ctx.font = "400 12px monospace"
  ctx.fillText("AWAITING ARCHIVAL PORTRAIT", w / 2, h / 2 + 20)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/**
 * Generates an aged fibrous parchment / rice-paper texture for the final burn-away wall.
 */
export function createPaperWallTexture(): THREE.CanvasTexture {
  const w = 1024
  const h = 768
  const c = document.createElement("canvas")
  c.width = w
  c.height = h
  const ctx = c.getContext("2d")!

  const grad = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.65)
  grad.addColorStop(0, "#e9dcc2")
  grad.addColorStop(0.55, "#cfbb96")
  grad.addColorStop(1, "#9c8460")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  let seed = 91827
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  // Handmade paper fibers
  for (let i = 0; i < 1200; i++) {
    const x1 = rand() * w
    const y1 = rand() * h
    const len = 8 + rand() * 34
    const ang = rand() * Math.PI * 2
    ctx.strokeStyle =
      rand() > 0.5
        ? "rgba(255, 248, 232, 0.16)"
        : "rgba(92, 68, 42, 0.1)"
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len)
    ctx.stroke()
  }

  // Subtle architectural seal emblem at center of paper wall
  ctx.strokeStyle = "rgba(96, 68, 38, 0.34)"
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2)
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(w / 2, h / 2, 102, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = "rgba(86, 58, 30, 0.55)"
  ctx.font = "600 26px serif"
  ctx.textAlign = "center"
  ctx.fillText("ENYUGMA · III", w / 2, h / 2 + 8)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
