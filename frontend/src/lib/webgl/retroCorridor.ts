import * as THREE from "three"
import { Reflector } from "three/examples/jsm/objects/Reflector.js"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"
import { cuspsOf, multifoil, type Vec2 } from "@/lib/arch"

/**
 * The retro-India corridor: a painted arcade with multifoil arches, patchwork
 * and Manjusha murals, a tiled floor and a single-screen cinema at the far end.
 *
 * All artwork lives in /public/textures/retro as plain images, so any wall,
 * sign or arch can be repainted by replacing one file.
 */

const ART = "/textures/retro/"

export const RETRO = {
  neel: "#1f3a86",
  haldi: "#eda71f",
  sindoor: "#c8321f",
  katha: "#5a1420",
  rani: "#c9216a",
  mor: "#12806f",
  malai: "#f5e2b2",
} as const

/** Pillars and arches stand on these lines; a painted bay fills each gap. */
export const ARCH_Z = [-4.2, -9.0, -13.8, -18.6, -23.4, -28.2]

/** Corridor half width, wall height, and the arch curve the art is painted to. */
const WALL_X = 4.3
const WALL_H = 7.2
const BAY_LEN = 4.8
const ARCH = {
  half: 3.32,
  spring: 3.7,
  apex: 6.1,
  outer: 4.32,
  bottom: 3.3,
  top: 7.3,
}
const FOILS = 11

type BayArt = "bay-haldi" | "bay-ganga"

const polishedFloorShader = {
  name: "PolishedFloorShader",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vReflect;
    varying vec3 vWorld;
    void main() {
      vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
      vReflect = textureMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    varying vec4 vReflect;
    varying vec3 vWorld;
    void main() {
      vec2 uv = vReflect.xy / max(vReflect.w, 0.0001);
      // Old polished cement: smear the reflection along the view direction
      vec3 refl = vec3(0.0);
      for (int i = -3; i <= 3; i++) {
        float o = float(i);
        refl += texture2D(tDiffuse, uv + vec2(o * 0.0012, o * 0.006)).rgb;
      }
      refl /= 7.0;
      vec3 view = normalize(cameraPosition - vWorld);
      float fresnel = pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
      gl_FragColor = vec4(refl, 0.05 + 0.42 * fresnel);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
}

export interface PhotoPoster {
  texture: THREE.CanvasTexture
  setImage: (img: HTMLImageElement | null) => void
}

const loadSignFont = (sample: string) =>
  document.fonts.load('400 64px "Yatra One"', sample).catch(() => [])

/** Paints an event photo into a hand-lettered film poster. */
export function createPhotoPoster(title: string, index: number): PhotoPoster {
  const w = 768
  const h = 1024
  const [ground, edge, shade] = (
    [
      [RETRO.sindoor, RETRO.neel, RETRO.katha],
      [RETRO.neel, RETRO.rani, RETRO.sindoor],
      [RETRO.mor, RETRO.katha, RETRO.sindoor],
      [RETRO.rani, RETRO.neel, RETRO.katha],
    ] as const
  )[index % 4]
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  let photo: HTMLImageElement | null = null

  const draw = () => {
    ctx.fillStyle = edge
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = RETRO.haldi
    for (let i = 0; i < 24; i++) {
      for (const y of [18, h - 18]) {
        ctx.beginPath()
        ctx.arc(16 + i * 32, y, 9, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    for (let i = 1; i < 31; i++) {
      for (const x of [18, w - 18]) {
        ctx.beginPath()
        ctx.arc(x, 16 + i * 32, 9, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Sunburst behind the title
    ctx.save()
    ctx.beginPath()
    ctx.rect(38, 38, w - 76, h - 76)
    ctx.clip()
    ctx.fillStyle = ground
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = "rgba(255, 226, 160, 0.13)"
    for (let i = 0; i < 30; i++) {
      const a = (i * Math.PI) / 15
      ctx.beginPath()
      ctx.moveTo(w / 2, 660)
      ctx.arc(w / 2, 660, 900, a, a + Math.PI / 30)
      ctx.fill()
    }
    ctx.restore()

    const px = 62
    const py = 62
    const pw = w - 124
    const ph = 610
    ctx.fillStyle = RETRO.malai
    ctx.fillRect(px - 8, py - 8, pw + 16, ph + 16)
    if (photo) {
      const scale = Math.max(pw / photo.naturalWidth, ph / photo.naturalHeight)
      const sw = pw / scale
      const sh = ph / scale
      ctx.drawImage(
        photo,
        (photo.naturalWidth - sw) / 2,
        (photo.naturalHeight - sh) / 2,
        sw,
        sh,
        px,
        py,
        pw,
        ph
      )
    } else {
      ctx.fillStyle = RETRO.haldi
      ctx.fillRect(px, py, pw, ph)
    }

    // Title, broken over two lines when it needs them
    const words = title.split(" ")
    const lines =
      words.length > 1 && title.length > 9
        ? [
            words.slice(0, Math.ceil(words.length / 2)).join(" "),
            words.slice(Math.ceil(words.length / 2)).join(" "),
          ]
        : [title]
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.lineJoin = "round"
    const room = 262
    const base = lines.length === 1 ? 190 : 132
    lines.forEach((line, i) => {
      ctx.font = `400 ${base}px "Yatra One", serif`
      const size = Math.min(
        base,
        (base * (w - 150)) / ctx.measureText(line).width
      )
      ctx.font = `400 ${size}px "Yatra One", serif`
      const y = 696 + (room * (i + 0.5)) / lines.length + size * 0.06
      ctx.strokeStyle = "#2d0c12"
      ctx.lineWidth = size * 0.05
      const depth = Math.round(size * 0.09)
      for (let d = depth; d >= 0; d--) ctx.strokeText(line, w / 2 + d, y + d)
      ctx.fillStyle = shade
      for (let d = depth; d > 0; d--) ctx.fillText(line, w / 2 + d, y + d)
      ctx.fillStyle = i === 0 ? RETRO.haldi : RETRO.malai
      ctx.fillText(line, w / 2, y)
    })
    texture.needsUpdate = true
  }

  draw()
  void loadSignFont(title).then(draw)
  return {
    texture,
    setImage: (img) => {
      photo = img
      draw()
    },
  }
}

export interface RetroCorridorHandle {
  object: THREE.Group
  wallPaint: THREE.MeshStandardMaterial
  timber: THREE.MeshStandardMaterial
  brass: THREE.MeshStandardMaterial
  /** `screen` is the 0..1 visibility of the film, so its frame fades with it. */
  update: (time: number, screen: number) => void
  setReflectionVisible: (visible: boolean) => void
  dispose: () => void
}

export function createRetroCorridor(options: {
  isMobile: boolean
  maxAnisotropy: number
  lanternPositions: [number, number, number][]
}): RetroCorridorHandle {
  const { isMobile, lanternPositions } = options
  const anisotropy = Math.min(isMobile ? 4 : 16, options.maxAnisotropy)
  const root = new THREE.Group()
  root.name = "retro-corridor"

  const loader = new THREE.TextureLoader()
  const cache = new Map<string, THREE.Texture>()
  const art = (name: string) => {
    const hit = cache.get(name)
    if (hit) return hit
    const tex = loader.load(`${ART}${name}.webp`)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.anisotropy = anisotropy
    cache.set(name, tex)
    return tex
  }
  const painted = (map: THREE.Texture, roughness = 0.86) =>
    new THREE.MeshStandardMaterial({ map, roughness, metalness: 0 })
  const flat = (color: string, roughness = 0.7) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })

  const paint = {
    katha: flat(RETRO.katha),
    sindoor: flat(RETRO.sindoor),
    haldi: flat(RETRO.haldi),
    neel: flat(RETRO.neel),
    rani: flat(RETRO.rani),
    mor: flat(RETRO.mor),
    malai: flat(RETRO.malai),
  }
  const brass = new THREE.MeshStandardMaterial({
    color: "#e0a83f",
    roughness: 0.28,
    metalness: 0.85,
  })

  const add = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material | THREE.Material[],
    x = 0,
    y = 0,
    z = 0,
    shadow = false
  ) => {
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadow
    parent.add(mesh)
    return mesh
  }

  // --- Floor: cement tiles, a dhurrie runner, and a soft polish over both
  const floorTex = art("floor")
  floorTex.repeat.set(18 / 2.3, 48 / 2.3)
  const floor = add(
    root,
    new THREE.PlaneGeometry(18, 48),
    painted(floorTex, 0.5),
    0,
    0,
    -13
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true

  const runnerTex = art("runner")
  runnerTex.repeat.set(1, 10)
  const runner = add(
    root,
    new THREE.PlaneGeometry(2, 40),
    painted(runnerTex, 0.96),
    0,
    0.012,
    -11.4
  )
  runner.rotation.x = -Math.PI / 2
  runner.receiveShadow = true

  const reflectorSize = isMobile ? 256 : 512
  const polishGeo = new THREE.PlaneGeometry(WALL_X * 2, 36)
  const polish = new Reflector(polishGeo, {
    clipBias: 0.003,
    textureWidth: reflectorSize,
    textureHeight: reflectorSize,
    shader: polishedFloorShader,
  })
  const polishMat = polish.material as THREE.ShaderMaterial
  polishMat.transparent = true
  polishMat.depthWrite = false
  polish.rotation.x = -Math.PI / 2
  polish.position.set(0, 0.02, -17.6)
  polish.renderOrder = 2
  root.add(polish)

  // --- Painted wall bays
  const bayMats: Record<BayArt, THREE.MeshStandardMaterial> = {
    "bay-haldi": painted(art("bay-haldi")),
    "bay-ganga": painted(art("bay-ganga")),
  }
  const bay = (side: -1 | 1, zNear: number, zFar: number, name: BayArt) => {
    const len = zNear - zFar
    const geo = new THREE.PlaneGeometry(len, WALL_H)
    // Partial bays show a slice of the mural instead of squashing it
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / BAY_LEN))
    const mesh = add(
      root,
      geo,
      bayMats[name],
      side * WALL_X,
      WALL_H / 2,
      (zNear + zFar) / 2
    )
    mesh.rotation.y = -side * (Math.PI / 2)
    mesh.receiveShadow = true
  }
  const edges = [0.4, ...ARCH_Z, -35.4]
  // Plain limewash throughout, with one river mural on each side
  const LEFT_MURAL = 2
  const RIGHT_MURAL = 3
  for (let i = 0; i < edges.length - 1; i++) {
    bay(
      -1,
      edges[i],
      edges[i + 1],
      i === LEFT_MURAL ? "bay-ganga" : "bay-haldi"
    )
    bay(
      1,
      edges[i],
      edges[i + 1],
      i === RIGHT_MURAL ? "bay-ganga" : "bay-haldi"
    )
  }

  // --- Shamiana canopy, sagging between arches
  const canopyTex = art("canopy")
  canopyTex.repeat.set(1.6, 1)
  const canopyMat = painted(canopyTex, 0.95)
  canopyMat.side = THREE.DoubleSide
  for (let i = 0; i < edges.length - 1; i++) {
    const len = edges[i] - edges[i + 1]
    const geo = new THREE.PlaneGeometry(WALL_X * 2, len, 1, 10)
    const p = geo.attributes.position
    for (let k = 0; k < p.count; k++) {
      p.setZ(k, Math.sin((p.getY(k) / len + 0.5) * Math.PI) * 0.55)
    }
    geo.computeVertexNormals()
    const cloth = add(
      root,
      geo,
      canopyMat,
      0,
      WALL_H,
      (edges[i] + edges[i + 1]) / 2
    )
    cloth.rotation.x = Math.PI / 2
  }

  // --- Multifoil arches
  const outline = multifoil(ARCH.half, ARCH.spring, ARCH.apex, FOILS)
  const archShape = new THREE.Shape()
  archShape.moveTo(-ARCH.outer, ARCH.bottom)
  archShape.lineTo(-ARCH.half, ARCH.bottom)
  outline.forEach(([x, y]) => archShape.lineTo(x, y))
  archShape.lineTo(ARCH.half, ARCH.bottom)
  archShape.lineTo(ARCH.outer, ARCH.bottom)
  archShape.lineTo(ARCH.outer, ARCH.top)
  archShape.lineTo(-ARCH.outer, ARCH.top)
  archShape.closePath()
  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.5,
    bevelEnabled: false,
  })
  archGeo.translate(0, 0, -0.25)
  const archArt = (name: string) => {
    const tex = art(name)
    // Extruded faces carry world-space UVs; fit the painting to the arch
    tex.repeat.set(1 / (ARCH.outer * 2), 1 / (ARCH.top - ARCH.bottom))
    tex.offset.set(0.5, -ARCH.bottom / (ARCH.top - ARCH.bottom))
    return painted(tex, 0.8)
  }
  const archStyles: [THREE.Material, THREE.Material][] = [
    [archArt("arch-sindoor"), paint.haldi],
    [archArt("arch-neel"), paint.haldi],
  ]
  const archLines = [...ARCH_Z, -31.35]
  archLines.forEach((z, i) => {
    const arch = new THREE.Mesh(archGeo, archStyles[i % archStyles.length])
    arch.position.z = z
    arch.castShadow = true
    root.add(arch)
  })

  // --- Soft contact shadows, so pillars and props sit on the floor
  const shadowCanvas = document.createElement("canvas")
  shadowCanvas.width = shadowCanvas.height = 128
  const shadowCtx = shadowCanvas.getContext("2d")!
  const shadowGrad = shadowCtx.createRadialGradient(64, 64, 18, 64, 64, 64)
  shadowGrad.addColorStop(0, "rgba(30,4,8,0.85)")
  shadowGrad.addColorStop(0.5, "rgba(30,4,8,0.4)")
  shadowGrad.addColorStop(1, "rgba(30,4,8,0)")
  shadowCtx.fillStyle = shadowGrad
  shadowCtx.fillRect(0, 0, 128, 128)
  const shadowTex = new THREE.CanvasTexture(shadowCanvas)
  cache.set("contact-shadow", shadowTex)
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  })
  const shadowGeo = new THREE.PlaneGeometry(1, 1)
  const contactShadow = (x: number, z: number, w: number, d: number) => {
    const blob = add(root, shadowGeo, shadowMat, x, 0.024, z)
    blob.rotation.x = -Math.PI / 2
    blob.scale.set(w, d, 1)
    blob.renderOrder = 3
  }

  // --- Fluted pillars
  const pillarMat = painted(art("pillar"), 0.55)
  const flutes = 16
  const makeShaft = (profile: Vec2[], fluteFrom: number, fluteTo: number) => {
    const top = profile[profile.length - 1][1]
    // Resample by height so the flutes start and stop cleanly
    const rings: THREE.Vector2[] = []
    for (let i = 0; i < profile.length - 1; i++) {
      const [r0, y0] = profile[i]
      const [r1, y1] = profile[i + 1]
      const n = Math.max(1, Math.ceil((y1 - y0) / 0.25))
      for (let k = 0; k < n; k++) {
        rings.push(
          new THREE.Vector2(r0 + ((r1 - r0) * k) / n, y0 + ((y1 - y0) * k) / n)
        )
      }
    }
    rings.push(new THREE.Vector2(...profile[profile.length - 1]))
    const geo = new THREE.LatheGeometry(rings, flutes * (isMobile ? 3 : 6))
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      uv.setY(i, y / top)
      if (y <= fluteFrom || y >= fluteTo) continue
      const a = Math.atan2(pos.getX(i), pos.getZ(i))
      const k = 1 - 0.09 * Math.pow(Math.abs(Math.cos((a * flutes) / 2)), 3)
      pos.setX(i, pos.getX(i) * k)
      pos.setZ(i, pos.getZ(i) * k)
    }
    geo.computeVertexNormals()
    return geo
  }
  const shaftGeo = makeShaft(
    [
      [0.41, 0],
      [0.44, 0.1],
      [0.36, 0.3],
      [0.33, 0.62],
      [0.315, 1.5],
      [0.29, 2.38],
      [0.33, 2.46],
      [0.29, 2.54],
      [0.43, 2.72],
    ],
    0.64,
    2.36
  )
  const plinthGeo = new THREE.BoxGeometry(0.96, 0.3, 0.96)
  const plinthTrimGeo = new THREE.BoxGeometry(1.02, 0.06, 1.02)
  const collarGeo = new THREE.TorusGeometry(0.4, 0.045, 10, 32)
  collarGeo.rotateX(Math.PI / 2)
  const capGeo = new THREE.BoxGeometry(0.98, 0.12, 0.98)
  const capLipGeo = new THREE.BoxGeometry(1.08, 0.06, 1.08)
  archLines.forEach((z) => {
    for (const side of [-1, 1]) {
      const g = new THREE.Group()
      g.position.set(side * 3.78, 0, z)
      add(g, plinthGeo, paint.katha, 0, 0.15, 0, true)
      add(g, plinthTrimGeo, paint.haldi, 0, 0.33, 0)
      add(g, collarGeo, paint.malai, 0, 0.4, 0)
      add(g, shaftGeo, pillarMat, 0, 0.41, 0, true)
      add(g, capGeo, paint.katha, 0, 3.18, 0)
      add(g, capLipGeo, paint.haldi, 0, 3.27, 0)
      root.add(g)
      contactShadow(side * 3.7, z, 1.9, 1.9)
    }
  })

  const bulbGeo = new THREE.SphereGeometry(0.036, 8, 6)
  const matrix = new THREE.Matrix4()
  const scale = new THREE.Vector3()

  // --- Marigold strings hung from the cusps
  const blooms: {
    x: number
    y: number
    z: number
    gold: boolean
    size?: number
  }[] = []
  const string = (x: number, y: number, z: number, count: number) => {
    for (let k = 0; k < count; k++) {
      const gold = k % 4 === 3 || k === count - 1
      blooms.push({ x, y: y - 0.05 - k * 0.092, z, gold })
    }
  }
  // Only at the shoulders of each arch, so the opening stays clear
  archLines.forEach((z) => {
    cuspsOf(outline).forEach(([x, y]) => {
      const reach = Math.abs(x) / ARCH.half
      if (reach > 0.6) string(x, y, z + 0.16, Math.round(1 + reach ** 1.6 * 8))
    })
  })

  // Outside: a full marigold toran over the doors
  const PORTAL = { half: 2.02, spring: 3.75, apex: 5.45, depth: 0.42, z: 0.44 }
  const portalOutline = multifoil(PORTAL.half, PORTAL.spring, PORTAL.apex, 9)
  cuspsOf(portalOutline).forEach(([x, y]) => {
    const reach = Math.abs(x) / PORTAL.half
    string(x, y, PORTAL.z + PORTAL.depth - 0.06, Math.round(3 + reach ** 2 * 9))
  })

  // Flower heads on the two potted marigolds by the doors
  const POT = { x: 4.35, z: 1.75 }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 26; i++) {
      const r = Math.sqrt((i + 0.5) / 26)
      const a = i * 2.4
      const dx = Math.cos(a) * r * 0.46
      const dy = Math.sin(a) * r * 0.32
      blooms.push({
        x: side * POT.x + dx,
        y: 1.02 + dy,
        z: POT.z + 0.42 * Math.sqrt(Math.max(0, 1 - r * r * 0.9)) + i * 0.001,
        gold: i % 3 === 0,
        size: 1.15,
      })
    }
  }

  // Flat painted flowers that always turn to face the visitor
  const bloomGeos = [0, 1].map((cell) => {
    const geo = new THREE.PlaneGeometry(0.15, 0.15)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + cell) / 2)
    return geo
  })
  const marigoldMat = painted(art("marigold"), 0.95)
  marigoldMat.alphaTest = 0.5
  marigoldMat.color.set("#dca058") // the lanterns hang close, so hold them back
  marigoldMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <defaultnormal_vertex>",
        "vec3 transformedNormal = vec3(0.0, 0.0, 1.0);"
      )
      .replace(
        "#include <project_vertex>",
        `vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
        mvPosition.xy += (mat3(instanceMatrix) * transformed).xy;
        gl_Position = projectionMatrix * mvPosition;`
      )
  }
  const marigolds = [false, true].map((gold, k) => {
    const set = blooms.filter((b) => b.gold === gold)
    const mesh = new THREE.InstancedMesh(bloomGeos[k], marigoldMat, set.length)
    set.forEach((b, i) => {
      matrix
        .makeRotationZ(i * 1.7)
        .scale(scale.setScalar(b.size ?? 1))
        .setPosition(b.x, b.y, b.z + (i % 2) * 0.004)
      mesh.setMatrixAt(i, matrix)
    })
    mesh.frustumCulled = false
    root.add(mesh)
    return mesh
  })

  // --- Hundi lanterns: coloured glass on brass chains
  const glassGeo = new THREE.LatheGeometry(
    [
      [0.02, -0.3],
      [0.12, -0.25],
      [0.21, -0.1],
      [0.2, 0.04],
      [0.11, 0.16],
      [0.13, 0.25],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    18
  )
  const glassColors = ["#ff4a2b", "#ffa51f", "#17c2a4", "#ff3d88"]
  const glassMats = glassColors.map(
    (color) =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.55,
        roughness: 0.12,
        side: THREE.DoubleSide,
      })
  )
  const glowCanvas = document.createElement("canvas")
  glowCanvas.width = glowCanvas.height = 128
  const glowCtx = glowCanvas.getContext("2d")!
  const glowGrad = glowCtx.createRadialGradient(64, 64, 2, 64, 64, 64)
  glowGrad.addColorStop(0, "rgba(255,255,255,0.95)")
  glowGrad.addColorStop(0.18, "rgba(255,255,255,0.45)")
  glowGrad.addColorStop(1, "rgba(255,255,255,0)")
  glowCtx.fillStyle = glowGrad
  glowCtx.fillRect(0, 0, 128, 128)
  const glowTex = new THREE.CanvasTexture(glowCanvas)
  cache.set("glow", glowTex)
  const glowMats = glassColors.map(
    (color) =>
      new THREE.SpriteMaterial({
        map: glowTex,
        color: new THREE.Color(color).lerp(new THREE.Color("#ffe2a0"), 0.6),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.75,
      })
  )
  const lampCapGeo = new THREE.ConeGeometry(0.17, 0.14, 18)
  const lampChainGeo = new THREE.CylinderGeometry(0.01, 0.01, 1, 6)
  const lampTipGeo = new THREE.SphereGeometry(0.035, 10, 8)
  const hangLantern = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    i: number,
    drop = 3
  ) => {
    const g = new THREE.Group()
    g.position.set(x, y, z)
    add(g, glassGeo, glassMats[i % glassMats.length])
    const glow = new THREE.Sprite(glowMats[i % glowMats.length])
    glow.scale.setScalar(1.1)
    glow.position.set(0, -0.06, 0.22)
    g.add(glow)
    add(g, lampCapGeo, brass, 0, 0.31, 0)
    add(g, lampTipGeo, brass, 0, -0.32, 0)
    const chain = add(g, lampChainGeo, brass, 0, 0.35 + drop / 2, 0)
    chain.scale.y = drop
    parent.add(g)
    return g
  }
  const lanterns = lanternPositions.map(([x, y, z], i) =>
    hangLantern(root, x, y, z, i)
  )

  // --- Hand-painted boards hung off the pillars, facing whoever walks in
  const boardGeo = new THREE.PlaneGeometry(1.02, 1.36)
  const boardBackGeo = new THREE.BoxGeometry(1.1, 1.44, 0.05)
  const rodGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.3, 8)
  const boards: THREE.Group[] = []
  const board = (
    name: string,
    side: -1 | 1,
    z: number,
    back: THREE.Material
  ) => {
    const g = new THREE.Group()
    g.position.set(side * 2.82, 3.05, z + 0.34)
    add(g, boardBackGeo, back, 0, -0.76, 0, true)
    add(g, boardGeo, painted(art(name), 0.75), 0, -0.76, 0.03)
    const rod = add(root, rodGeo, brass, side * 3.0, 3.09, z + 0.34)
    rod.rotation.z = Math.PI / 2
    root.add(g)
    boards.push(g)
  }
  // Each board hangs in front of a bay without a photo, so it never hides one
  board("sign-debug", -1, ARCH_Z[1], paint.katha)
  board("sign-server", 1, ARCH_Z[2], paint.haldi)
  board("sign-darkmode", 1, ARCH_Z[3], paint.haldi)

  // --- Props
  const trunk = (x: number, z: number, turn: number, body: THREE.Material) => {
    const g = new THREE.Group()
    g.position.set(x, 0, z)
    g.rotation.y = turn
    add(
      g,
      new RoundedBoxGeometry(1.06, 0.5, 0.62, 3, 0.04),
      body,
      0,
      0.27,
      0,
      true
    )
    for (const dx of [-0.36, 0.36]) {
      add(g, new THREE.BoxGeometry(0.07, 0.52, 0.65), brass, dx, 0.27, 0)
    }
    add(g, new THREE.BoxGeometry(0.16, 0.12, 0.03), brass, 0, 0.38, 0.325)
    root.add(g)
    contactShadow(x, z, 1.9, 1.35)
    return g
  }

  // Transistor radio
  const radioStand = trunk(-2.72, ARCH_Z[1] + 0.95, 0.42, paint.katha)
  const radio = new THREE.Group()
  radio.position.y = 0.53
  radioStand.add(radio)
  add(
    radio,
    new RoundedBoxGeometry(0.96, 0.62, 0.26, 4, 0.05),
    paint.sindoor,
    0,
    0.32,
    0,
    true
  )
  add(
    radio,
    new THREE.PlaneGeometry(0.86, 0.5375),
    painted(art("radio-face"), 0.55),
    0,
    0.32,
    0.132
  )
  const knobGeo = new THREE.CylinderGeometry(0.092, 0.1, 0.06, 24)
  knobGeo.rotateX(Math.PI / 2)
  const knob = add(radio, knobGeo, brass, 0.255, 0.225, 0.16)
  add(
    knob,
    new THREE.BoxGeometry(0.014, 0.07, 0.02),
    paint.katha,
    0,
    0.04,
    0.03
  )
  const handle = add(
    radio,
    new THREE.TorusGeometry(0.34, 0.024, 8, 24, Math.PI),
    brass,
    0,
    0.62,
    0
  )
  handle.scale.y = 0.5
  const aerial = add(
    radio,
    new THREE.CylinderGeometry(0.006, 0.01, 0.8, 6),
    brass,
    0.5,
    0.95,
    -0.06
  )
  aerial.rotation.z = -0.35

  // Gramophone, record turning
  const playerStand = trunk(2.72, ARCH_Z[2] + 0.95, -0.42, paint.katha)
  add(
    playerStand,
    new RoundedBoxGeometry(0.66, 0.24, 0.56, 3, 0.03),
    paint.katha,
    0,
    0.65,
    0,
    true
  )
  const record = new THREE.Group()
  record.position.set(-0.04, 0.785, 0)
  playerStand.add(record)
  add(
    record,
    new THREE.CylinderGeometry(0.24, 0.24, 0.014, 36),
    new THREE.MeshStandardMaterial({ color: "#17090c", roughness: 0.32 })
  )
  add(record, new THREE.CylinderGeometry(0.085, 0.085, 0.018, 24), paint.haldi)
  add(
    record,
    new THREE.BoxGeometry(0.1, 0.02, 0.02),
    paint.sindoor,
    0.03,
    0.002,
    0
  )
  const hornGeo = new THREE.LatheGeometry(
    [
      [0.028, 0],
      [0.035, 0.22],
      [0.07, 0.42],
      [0.16, 0.58],
      [0.31, 0.68],
      [0.41, 0.7],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    12
  )
  const hornMat = brass.clone()
  hornMat.side = THREE.DoubleSide
  const horn = add(playerStand, hornGeo, hornMat, 0.24, 0.86, -0.14, true)
  horn.rotation.set(0.85, 0, 0.28)
  add(
    playerStand,
    new THREE.CylinderGeometry(0.03, 0.03, 0.16, 10),
    brass,
    0.24,
    0.82,
    -0.14
  )

  // --- Enyugma Talkies: the frame and marquee around the film
  const talkies = new THREE.Group()
  talkies.position.set(0, 2.55, -24.2)
  const fades: THREE.Material[] = []
  const fading = <T extends THREE.Material>(mat: T) => {
    mat.transparent = true
    fades.push(mat)
    return mat
  }
  const rail = fading(flat(RETRO.katha))
  const trim = fading(flat(RETRO.haldi))
  for (const y of [-1.66, 1.66]) {
    add(talkies, new THREE.BoxGeometry(5.95, 0.2, 0.12), rail, 0, y, 0)
    add(
      talkies,
      new THREE.BoxGeometry(5.66, 0.04, 0.14),
      trim,
      0,
      y - Math.sign(y) * 0.09,
      0
    )
  }
  for (const x of [-2.88, 2.88]) {
    add(talkies, new THREE.BoxGeometry(0.2, 3.5, 0.12), rail, x, 0, 0)
    add(
      talkies,
      new THREE.BoxGeometry(0.04, 3.2, 0.14),
      trim,
      x - Math.sign(x) * 0.09,
      0,
      0
    )
  }
  add(
    talkies,
    new THREE.PlaneGeometry(3.6, 0.9),
    fading(new THREE.MeshBasicMaterial({ map: art("marquee") })),
    0,
    2.22,
    0.02
  )
  const frameBulbSpots: Vec2[] = []
  for (let i = 0; i <= 24; i++) {
    const x = -2.88 + i * 0.24
    frameBulbSpots.push([x, -1.68], [x, 1.7])
  }
  for (let i = 1; i < 14; i++) {
    const y = -1.68 + i * 0.241
    frameBulbSpots.push([-2.9, y], [2.9, y])
  }
  const frameBulbMat = fading(new THREE.MeshBasicMaterial({ color: "#ffe2a0" }))
  const frameBulbs = new THREE.InstancedMesh(
    bulbGeo,
    frameBulbMat,
    frameBulbSpots.length
  )
  frameBulbSpots.forEach(([x, y], i) =>
    frameBulbs.setMatrixAt(i, matrix.makeTranslation(x, y, 0.09))
  )
  frameBulbs.frustumCulled = false
  talkies.add(frameBulbs)
  root.add(talkies)

  // --- Quilted end wall revealed when the poster burns
  const quilt = art("patchwork")
  const endWall = add(
    root,
    new THREE.PlaneGeometry(WALL_X * 2, WALL_H),
    painted(quilt),
    0,
    WALL_H / 2,
    -35.2
  )
  quilt.repeat.set(0.8, 1)
  endWall.receiveShadow = true

  // --- Outside: the painted haveli front, with a raised portal round the doors
  const frontShape = new THREE.Shape()
  frontShape.moveTo(-14, 0)
  frontShape.lineTo(-1.86, 0)
  frontShape.lineTo(-1.86, 5.0)
  frontShape.lineTo(1.86, 5.0)
  frontShape.lineTo(1.86, 0)
  frontShape.lineTo(14, 0)
  frontShape.lineTo(14, 10)
  frontShape.lineTo(-14, 10)
  frontShape.closePath()
  const frontTex = art("facade")
  frontTex.wrapS = THREE.MirroredRepeatWrapping
  frontTex.repeat.set(1 / 16, 1 / 10)
  frontTex.offset.set(0.5, 0)
  const front = add(
    root,
    new THREE.ShapeGeometry(frontShape),
    painted(frontTex),
    0,
    0,
    0.42
  )
  front.receiveShadow = true

  const portalShape = new THREE.Shape()
  portalShape.moveTo(-2.75, 0)
  portalShape.lineTo(-PORTAL.half, 0)
  portalOutline.forEach(([x, y]) => portalShape.lineTo(x, y))
  portalShape.lineTo(PORTAL.half, 0)
  portalShape.lineTo(2.75, 0)
  portalShape.lineTo(2.75, 6.3)
  portalShape.lineTo(-2.75, 6.3)
  portalShape.closePath()
  const portalTex = art("portal")
  portalTex.repeat.set(1 / 5.5, 1 / 6.3)
  portalTex.offset.set(0.5, 0)
  const portal = add(
    root,
    new THREE.ExtrudeGeometry(portalShape, {
      depth: PORTAL.depth,
      bevelEnabled: false,
    }),
    [painted(portalTex, 0.8), paint.haldi],
    0,
    0,
    PORTAL.z,
    true
  )
  portal.receiveShadow = true

  // Tall columns either side, carrying a painted lintel and cornice
  const columnGeo = makeShaft(
    [
      [0.38, 0],
      [0.41, 0.14],
      [0.33, 0.42],
      [0.3, 0.9],
      [0.285, 2.8],
      [0.265, 4.78],
      [0.31, 4.9],
      [0.27, 5.02],
      [0.4, 5.3],
    ],
    0.95,
    4.74
  )
  const COLUMN_X = 3.12
  const COLUMN_Z = 1.0
  for (const side of [-1, 1]) {
    const g = new THREE.Group()
    g.position.set(side * COLUMN_X, 0, COLUMN_Z)
    add(
      g,
      new THREE.BoxGeometry(0.98, 0.5, 0.98),
      paint.katha,
      0,
      0.25,
      0,
      true
    )
    add(g, plinthTrimGeo, paint.haldi, 0, 0.53, 0)
    add(g, collarGeo, paint.malai, 0, 0.59, 0)
    add(g, columnGeo, pillarMat, 0, 0.6, 0, true)
    add(g, capGeo, paint.katha, 0, 5.94, 0)
    add(g, capLipGeo, paint.haldi, 0, 6.03, 0)
    root.add(g)
    contactShadow(side * COLUMN_X, COLUMN_Z, 2, 2)
  }
  const friezeTex = art("frieze")
  friezeTex.repeat.set(0.95, 1)
  const lintel = add(
    root,
    new THREE.BoxGeometry(7.5, 0.5, 1.15),
    paint.katha,
    0,
    6.31,
    0.98,
    true
  )
  lintel.receiveShadow = true
  add(
    root,
    new THREE.PlaneGeometry(7.4, 0.44),
    painted(friezeTex, 0.8),
    0,
    6.31,
    1.56
  )
  add(
    root,
    new THREE.BoxGeometry(7.8, 0.12, 1.4),
    paint.haldi,
    0,
    6.62,
    1.0,
    true
  )
  add(
    root,
    new THREE.BoxGeometry(8.1, 0.14, 1.6),
    paint.sindoor,
    0,
    6.75,
    1.0,
    true
  )

  // Low step up to the threshold
  const step = add(
    root,
    new THREE.BoxGeometry(5.2, 0.12, 1.5),
    paint.katha,
    0,
    0.0,
    1.15,
    true
  )
  step.receiveShadow = true

  // Lanterns on the wall, and a pot of marigolds under each
  const potGeo = new THREE.LatheGeometry(
    [
      [0.2, 0],
      [0.3, 0.12],
      [0.36, 0.32],
      [0.3, 0.5],
      [0.27, 0.54],
      [0.34, 0.6],
      [0.34, 0.65],
      [0.24, 0.62],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    28
  )
  const terracotta = flat("#b5532c", 0.9)
  const leafMat = flat("#2f6b3a", 0.8)
  const leafGeo = new THREE.SphereGeometry(0.5, 14, 10)
  for (const side of [-1, 1]) {
    lanterns.push(
      hangLantern(root, side * 3.98, 4.75, 1.5, side < 0 ? 1 : 0, 1.6)
    )
    const pot = add(root, potGeo, terracotta, side * POT.x, 0, POT.z, true)
    pot.scale.setScalar(1.15)
    const bush = add(root, leafGeo, leafMat, side * POT.x, 0.98, POT.z, true)
    bush.scale.set(0.95, 0.68, 0.8)
    contactShadow(side * POT.x, POT.z, 1.6, 1.6)
  }

  const onColor = new THREE.Color("#ffe9b8")
  const offColor = new THREE.Color("#a8641f")
  let lastScreen = -1

  return {
    object: root,
    wallPaint: paint.sindoor,
    timber: paint.katha,
    brass,
    update: (time, screen) => {
      const phase = 0.5 + 0.5 * Math.sin(time * 3)
      frameBulbMat.color.lerpColors(offColor, onColor, 0.6 + 0.4 * phase)

      lanterns.forEach((l, i) => {
        l.rotation.z = Math.sin(time * 0.8 + i * 1.9) * 0.02
      })
      boards.forEach((b, i) => {
        b.rotation.x = Math.sin(time * 0.9 + i * 2.1) * 0.025
      })
      record.rotation.y = -time * 2.4

      if (screen !== lastScreen) {
        lastScreen = screen
        talkies.visible = screen > 0.01
        const opacity = Math.min(1, screen * 1.4)
        fades.forEach((m) => {
          m.opacity = opacity
        })
      }
    },
    setReflectionVisible: (visible) => {
      polish.visible = visible
    },
    dispose: () => {
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      root.traverse((node) => {
        if (!(node instanceof THREE.Mesh)) return
        geometries.add(node.geometry as THREE.BufferGeometry)
        const mats = node.material as THREE.Material | THREE.Material[]
        ;(Array.isArray(mats) ? mats : [mats]).forEach((m) => materials.add(m))
      })
      geometries.forEach((g) => g.dispose())
      materials.forEach((m) => m.dispose())
      cache.forEach((t) => t.dispose())
      frameBulbs.dispose()
      marigolds.forEach((m) => m.dispose())
      glowMats.forEach((m) => m.dispose())
      polish.dispose()
    },
  }
}

/** The house curtain shown on the screen until the film starts. */
export function createStageCurtain(): THREE.CanvasTexture {
  const w = 1280
  const h = 720
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  const texture = new THREE.CanvasTexture(canvas)

  const draw = () => {
    const folds = 26
    for (let i = 0; i < folds; i++) {
      const x = (i * w) / folds
      const fold = ctx.createLinearGradient(x, 0, x + w / folds, 0)
      fold.addColorStop(0, "#5e0f18")
      fold.addColorStop(0.35, "#b3261f")
      fold.addColorStop(0.6, "#c93a28")
      fold.addColorStop(1, "#5e0f18")
      ctx.fillStyle = fold
      ctx.fillRect(x, 0, w / folds + 1, h)
    }
    const depth = ctx.createLinearGradient(0, 0, 0, h)
    depth.addColorStop(0, "rgba(40,4,10,0.65)")
    depth.addColorStop(0.3, "rgba(40,4,10,0)")
    depth.addColorStop(1, "rgba(40,4,10,0.35)")
    ctx.fillStyle = depth
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = RETRO.haldi
    ctx.fillRect(0, h - 74, w, 10)
    for (let i = 0; i <= folds * 2; i++) {
      ctx.beginPath()
      ctx.arc((i * w) / (folds * 2), h - 58, 13, 0, Math.PI)
      ctx.fill()
    }

    ctx.textAlign = "center"
    ctx.lineJoin = "round"
    const line = (text: string, y: number, size: number, ink: string) => {
      ctx.font = `400 ${size}px "Yatra One", serif`
      ctx.strokeStyle = "#2d0c12"
      ctx.lineWidth = size * 0.07
      for (let d = Math.round(size * 0.07); d >= 0; d--) {
        ctx.strokeText(text, w / 2 + d, y + d)
      }
      ctx.fillStyle = ink
      ctx.fillText(text, w / 2, y)
    }
    line("शो शुरू होने वाला है", 350, 122, RETRO.haldi)
    line("The show is about to begin", 470, 58, RETRO.malai)
    texture.needsUpdate = true
  }

  draw()
  void Promise.all([loadSignFont("शो"), loadSignFont("The")]).then(draw)
  return texture
}
