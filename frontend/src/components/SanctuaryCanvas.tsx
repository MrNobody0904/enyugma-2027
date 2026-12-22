import { useEffect, useRef } from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"
import gsap from "gsap"
import type { VideoReel } from "@/data/exhibition"
import type { PastEventPainting } from "@/data/pastEventPaintings"
import { loadPhotoDoorLeafTextures } from "@/lib/webgl/photorealAssets"
import {
  createPhotoPoster,
  createRetroCorridor,
  RETRO,
  type PhotoPoster,
} from "@/lib/webgl/retroCorridor"
import { renderProceduralVideoFrame } from "@/lib/webgl/proceduralAssets"
import {
  burningPaperFragmentShader,
  burningPaperVertexShader,
  particleFragmentShader,
  particleVertexShader,
  videoScreenFragmentShader,
  videoScreenVertexShader,
} from "@/lib/webgl/shaders"

export type GatePhase = "closed" | "opening" | "entered"

export interface VideoTelemetry {
  currentTime: number
  duration: number
  isReady: boolean
  usingProceduralFallback: boolean
}

/** Where the visitor stands before the doors open: the whole front in frame */
const GATE_VIEW = { y: 2.4, z: 10.4, lookY: 2.95 }

interface SanctuaryCanvasProps {
  gatePhase: GatePhase
  scrollProgressRef: React.MutableRefObject<number>
  filmProgressRef: React.MutableRefObject<number>
  activeReel: VideoReel
  paintings: PastEventPainting[]
  isAutoPlaying: boolean
  playbackRate: number
  seekRequestRef: React.MutableRefObject<number | null>
  cinemaFocus: boolean
  onGateOpened: () => void
  onGateClosed: () => void
  onTelemetry: (telemetry: VideoTelemetry) => void
  onAutoPlayProgress: (normalizedFilmProgress: number) => void
}

export function SanctuaryCanvas({
  gatePhase,
  scrollProgressRef,
  filmProgressRef,
  activeReel,
  paintings,
  isAutoPlaying,
  playbackRate,
  seekRequestRef,
  cinemaFocus,
  onGateOpened,
  onGateClosed,
  onTelemetry,
  onAutoPlayProgress,
}: SanctuaryCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const gatePhaseRef = useRef<GatePhase>(gatePhase)
  const prevGatePhaseRef = useRef<GatePhase>(gatePhase)
  const prevReelIdRef = useRef<string>(activeReel.id)
  const isAutoPlayingRef = useRef<boolean>(isAutoPlaying)
  const playbackRateRef = useRef<number>(playbackRate)
  const cinemaFocusRef = useRef<boolean>(cinemaFocus)
  const callbacksRef = useRef({
    onGateOpened,
    onGateClosed,
    onTelemetry,
    onAutoPlayProgress,
  })

  useEffect(() => {
    gatePhaseRef.current = gatePhase
    isAutoPlayingRef.current = isAutoPlaying
    playbackRateRef.current = playbackRate
    cinemaFocusRef.current = cinemaFocus
    callbacksRef.current = {
      onGateOpened,
      onGateClosed,
      onTelemetry,
      onAutoPlayProgress,
    }
  }, [
    gatePhase,
    isAutoPlaying,
    playbackRate,
    cinemaFocus,
    onGateOpened,
    onGateClosed,
    onTelemetry,
    onAutoPlayProgress,
  ])

  const sceneControllerRef = useRef<{
    triggerOpenGate: () => void
    triggerCloseGate: () => void
    loadReel: (reel: VideoReel) => void
    syncPaintings: (items: PastEventPainting[]) => void
    setPlaybackRate: (rate: number) => void
    setAutoPlay: (play: boolean) => void
  } | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const isMobile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches
    const maxPixelRatio = isMobile ? 1.5 : 2
    const getResponsiveFov = (w: number, h: number) => {
      const aspect = w / Math.max(1, h)
      return aspect < 0.72 ? 58 : aspect < 1.0 ? 50 : 44
    }

    const scene = new THREE.Scene()
    const fogColor = new THREE.Color("#2a0f2e")
    scene.background = fogColor
    scene.fog = new THREE.FogExp2("#2a0f2e", 0.014)

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(container.clientWidth, container.clientHeight),
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      110
    )
    camera.position.set(0, GATE_VIEW.y, GATE_VIEW.z)

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: "high-performance",
      alpha: false,
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, maxPixelRatio))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.toneMapping = THREE.NeutralToneMapping // keeps painted colours saturated
    renderer.toneMappingExposure = 1.0
    renderer.shadowMap.enabled = !isMobile
    renderer.shadowMap.type = THREE.PCFShadowMap
    container.appendChild(renderer.domElement)

    // Environment reflections for brass, glass and polished tile
    const pmremGenerator = new THREE.PMREMGenerator(renderer)
    const roomEnv = new RoomEnvironment()
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04)
    scene.environment = envRT.texture
    scene.environmentIntensity = 0.22
    roomEnv.dispose()

    // Lighting
    const hemiLight = new THREE.HemisphereLight("#fff3e0", "#7a3a3a", 0.85)
    scene.add(hemiLight)

    const entrySunLight = new THREE.DirectionalLight("#fff0d2", 2.3)
    entrySunLight.position.set(-5, 8.6, 9.5)
    entrySunLight.castShadow = !isMobile
    entrySunLight.shadow.mapSize.set(isMobile ? 512 : 2048, isMobile ? 512 : 2048)
    entrySunLight.shadow.camera.near = 1
    entrySunLight.shadow.camera.far = 30
    entrySunLight.shadow.camera.left = -8
    entrySunLight.shadow.camera.right = 8
    entrySunLight.shadow.camera.top = 9
    entrySunLight.shadow.camera.bottom = -4
    entrySunLight.shadow.bias = -0.0005
    scene.add(entrySunLight)

    const lanternLight = new THREE.PointLight("#ffd29a", 18, 0, 2)
    lanternLight.position.set(1.4, 4.3, 3.2)
    lanternLight.castShadow = !isMobile
    lanternLight.shadow.bias = -0.001
    scene.add(lanternLight)

    // Hundi lanterns hung mid-bay, one warm pool of light per bay
    const sconceLights: THREE.PointLight[] = []
    const sconcePositions: [number, number, number][] = [
      [1.7, 4.35, -6.6],
      [-1.7, 4.35, -11.4],
      [1.7, 4.35, -16.2],
      [-1.7, 4.35, -21.0],
      [1.7, 4.35, -25.8],
    ]
    sconcePositions.forEach(([x, y, z]) => {
      const l = new THREE.PointLight("#ffdcae", 13, 0, 1.5)
      l.position.set(x, y, z)
      scene.add(l)
      sconceLights.push(l)
    })

    // Travels with the visitor so boards and posters ahead stay readable
    const visitorLight = new THREE.PointLight("#fff1d8", 9, 14, 1.4)
    scene.add(visitorLight)

    // Fire light pulsing at the Burning Paper Wall
    const burnLight = new THREE.PointLight("#ff6e1a", 0, 18, 1.4)
    burnLight.position.set(0, 2.4, -30.2)
    scene.add(burnLight)

    // The painted corridor: walls, arches, pillars, floor, canopy, props
    const leftDoorTex = loadPhotoDoorLeafTextures("left")
    const rightDoorTex = loadPhotoDoorLeafTextures("right")
    const endPosterTex = new THREE.TextureLoader().load(
      "/textures/retro/end-poster.webp"
    )
    endPosterTex.colorSpace = THREE.SRGBColorSpace
    endPosterTex.anisotropy = 4

    const corridor = createRetroCorridor({
      isMobile,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      lanternPositions: sconcePositions,
    })
    scene.add(corridor.object)
    const { wallPaint, timber, brass: brassMat } = corridor

    // Door alcove (z = 0): wall thickness behind the painted front, and the frame
    const gateGroup = new THREE.Group()

    const leftEntryWall = new THREE.Mesh(new THREE.BoxGeometry(10, 9.5, 0.8), wallPaint)
    leftEntryWall.position.set(-6.75, 4.75, 0)
    leftEntryWall.receiveShadow = true
    const rightEntryWall = leftEntryWall.clone()
    rightEntryWall.position.x = 6.75
    const topEntryWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 0.8), wallPaint)
    topEntryWall.position.set(0, 7.05, 0)
    topEntryWall.receiveShadow = true
    gateGroup.add(leftEntryWall, rightEntryWall, topEntryWall)

    const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.88, 0.96), timber)
    leftJamb.position.set(-1.76, 2.44, 0.04)
    const rightJamb = leftJamb.clone()
    rightJamb.position.x = 1.76
    const topJamb = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.18, 0.96), timber)
    topJamb.position.set(0, 4.93, 0.04)
    const sill = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.08, 0.6), timber)
    sill.position.set(0, 0.04, 0.06)
    gateGroup.add(leftJamb, rightJamb, topJamb, sill)

    const buildPhotorealDoorLeaf = (
      side: "left" | "right",
      textures: {
        map: THREE.CanvasTexture
        bumpMap: THREE.CanvasTexture
        roughnessMap: THREE.CanvasTexture
      }
    ) => {
      const pivot = new THREE.Group()
      const leafWidth = 1.66
      const leafHeight = 4.74
      pivot.position.set(side === "left" ? -1.67 : 1.67, 0.06, 0.06)

      const offsetX = side === "left" ? leafWidth / 2 : -leafWidth / 2

      const faceMat = new THREE.MeshStandardMaterial({
        map: textures.map,
        color: new THREE.Color(0.85, 1.35, 1.4), // lift the photo to peacock teal
        bumpMap: textures.bumpMap,
        bumpScale: 0.055,
        roughnessMap: textures.roughnessMap,
        roughness: 0.78,
        metalness: 0.18,
      })

      const sideEdgeMat = new THREE.MeshStandardMaterial({
        color: "#223430",
        roughness: 0.68,
        metalness: 0.12,
      })

      const slab = new THREE.Mesh(new THREE.BoxGeometry(leafWidth, leafHeight, 0.14), [
        sideEdgeMat,
        sideEdgeMat,
        sideEdgeMat,
        sideEdgeMat,
        faceMat,
        faceMat,
      ])
      slab.position.set(offsetX, leafHeight / 2, 0)
      slab.castShadow = true
      slab.receiveShadow = true
      pivot.add(slab)

      return pivot
    }

    const leftDoorPivot = buildPhotorealDoorLeaf("left", leftDoorTex)
    const rightDoorPivot = buildPhotorealDoorLeaf("right", rightDoorTex)
    gateGroup.add(leftDoorPivot, rightDoorPivot)

    const seamGlowMat = new THREE.MeshBasicMaterial({
      color: "#ffd68a",
      transparent: true,
      opacity: 0.32,
    })
    const seamGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 4.65), seamGlowMat)
    seamGlow.position.set(0, 2.42, 0.14)
    gateGroup.add(seamGlow)

    scene.add(gateGroup)

    // Event photos, painted up as film posters and tilted towards the visitor
    const posters = new Map<string, { poster: PhotoPoster; currentUrl: string | null }>()
    const frameColors = [RETRO.katha]
    const posterResources: { dispose: () => void }[] = []

    paintings.forEach((art, i) => {
      const side = art.side === "left" ? -1 : 1
      const frameGroup = new THREE.Group()
      frameGroup.position.set(side * 3.98, 2.5, art.z)
      frameGroup.rotation.y = -side * (Math.PI / 2 - 0.24)

      const poster = createPhotoPoster(art.title, i)
      const posterMat = new THREE.MeshStandardMaterial({
        map: poster.texture,
        roughness: 0.7,
      })
      const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 2.48), posterMat)
      posterMesh.position.z = 0.062
      const woodMat = new THREE.MeshStandardMaterial({
        color: frameColors[i % frameColors.length],
        roughness: 0.6,
      })
      const wood = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.72, 0.1), woodMat)
      wood.castShadow = true
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.94, 2.56, 0.112), brassMat)
      frameGroup.add(wood, trim, posterMesh)
      scene.add(frameGroup)

      posters.set(art.id, { poster, currentUrl: null })
      posterResources.push(
        poster.texture,
        posterMat,
        woodMat,
        posterMesh.geometry,
        wood.geometry,
        trim.geometry
      )
    })

    const syncPaintings = (items: PastEventPainting[]) => {
      items.forEach((item) => {
        const entry = posters.get(item.id)
        if (!entry || entry.currentUrl === item.imageUrl) return
        entry.currentUrl = item.imageUrl
        if (!item.imageUrl) {
          entry.poster.setImage(null)
          return
        }
        const img = new Image()
        img.crossOrigin = "anonymous"
        img.onload = () => {
          if (entry.currentUrl === item.imageUrl) entry.poster.setImage(img)
        }
        img.src = item.imageUrl
      })
    }
    syncPaintings(paintings)

    // 5. Scroll-Controlled Video Projection inside Mid-Alley Sanctuary Arch
    const videoEl = document.createElement("video")
    videoEl.playsInline = true
    videoEl.muted = true
    videoEl.loop = false
    videoEl.preload = "auto"

    const videoTexture = new THREE.VideoTexture(videoEl)
    videoTexture.colorSpace = THREE.SRGBColorSpace
    videoTexture.minFilter = THREE.LinearFilter
    videoTexture.magFilter = THREE.LinearFilter

    const procCanvas = document.createElement("canvas")
    procCanvas.width = 1280
    procCanvas.height = 720
    const procCtx = procCanvas.getContext("2d")
    const procTexture = new THREE.CanvasTexture(procCanvas)
    procTexture.colorSpace = THREE.SRGBColorSpace
    const PROCEDURAL_DURATION = 24.0
    const REEL_LOCK_SCROLL = 0.65

    let usingProcedural = false
    let videoReady = false
    let videoDuration = PROCEDURAL_DURATION
    let loadTimeoutId: number | null = null
    let triedFallbackUrl = false
    let loadedReel: VideoReel = activeReel
    let reelFinished = false

    const screenUniforms = {
      uTexture: { value: videoTexture as THREE.Texture },
      uTime: { value: 0 },
      uCurve: { value: 0.25 },
      uReveal: { value: 0 },
      uScrollProgress: { value: 0 },
      uAccentColor: { value: new THREE.Color(activeReel.accentHex) },
    }

    const screenGeometry = new THREE.PlaneGeometry(5.6, 3.15, 36, 12)
    const screenMaterial = new THREE.ShaderMaterial({
      uniforms: screenUniforms,
      vertexShader: videoScreenVertexShader,
      fragmentShader: videoScreenFragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
    })
    const videoScreenMesh = new THREE.Mesh(screenGeometry, screenMaterial)
    videoScreenMesh.position.set(0, 2.55, -24.5)
    videoScreenMesh.frustumCulled = false
    scene.add(videoScreenMesh)

    // 6. Final Paper Wall at the End of the Alley (z = -31.8) with GLSL Burn-Off Shader
    const paperUniforms = {
      uTexture: { value: endPosterTex },
      uTime: { value: 0 },
      uBurn: { value: 0 },
    }
    const paperGeo = new THREE.PlaneGeometry(
      7.6,
      7.2,
      isMobile ? 24 : 48,
      isMobile ? 18 : 36
    )
    const paperMat = new THREE.ShaderMaterial({
      uniforms: paperUniforms,
      vertexShader: burningPaperVertexShader,
      fragmentShader: burningPaperFragmentShader,
      transparent: true,
      side: THREE.DoubleSide,
    })
    const paperWallMesh = new THREE.Mesh(paperGeo, paperMat)
    paperWallMesh.position.set(0, 3.55, -31.6)
    scene.add(paperWallMesh)

    // Real soft-edged warm spotlight tucked just behind the paper wall (z = -31.6)
    const sanctumSpot = new THREE.SpotLight("#ffd9a0", 60, 10, Math.PI / 3.8, 1, 2)
    sanctumSpot.position.set(0, 5.4, -31.8)
    sanctumSpot.target.position.set(0, 2.5, -35.2)
    scene.add(sanctumSpot)
    scene.add(sanctumSpot.target)


    // 7. Marigold petals drifting down
    const particleCount = isMobile ? 40 : 90
    const particlePos = new Float32Array(particleCount * 3)
    const particleScales = new Float32Array(particleCount)
    const particlePhases = new Float32Array(particleCount)
    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 8.2
      particlePos[i * 3 + 1] = 0.35 + Math.random() * 5.2
      particlePos[i * 3 + 2] = 6.0 - Math.random() * 38
      particleScales[i] = 0.55 + Math.random() * 1.35
      particlePhases[i] = Math.random() * Math.PI * 2
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePos, 3))
    particleGeo.setAttribute("aScale", new THREE.BufferAttribute(particleScales, 1))
    particleGeo.setAttribute("aPhase", new THREE.BufferAttribute(particlePhases, 1))

    const particleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, maxPixelRatio) },
      uColor: { value: new THREE.Color("#ff9a1f") },
    }
    const particleMat = new THREE.ShaderMaterial({
      uniforms: particleUniforms,
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Video loader helpers
    const emitTelemetry = (currentTime: number) => {
      callbacksRef.current.onTelemetry({
        currentTime,
        duration: videoDuration,
        isReady: videoReady,
        usingProceduralFallback: usingProcedural,
      })
    }

    const activateProceduralFallback = () => {
      if (loadTimeoutId !== null) {
        window.clearTimeout(loadTimeoutId)
        loadTimeoutId = null
      }
      usingProcedural = true
      videoReady = true
      videoDuration = PROCEDURAL_DURATION
      screenUniforms.uTexture.value = procTexture
      if (procCtx) {
        renderProceduralVideoFrame(
          procCtx,
          procCanvas.width,
          procCanvas.height,
          filmProgressRef.current
        )
        procTexture.needsUpdate = true
      }
      emitTelemetry(filmProgressRef.current * PROCEDURAL_DURATION)
    }

    const applyCorsForUrl = (url: string) => {
      try {
        const parsed = new URL(url, window.location.href)
        if (parsed.origin !== window.location.origin && /^https?:$/.test(parsed.protocol)) {
          videoEl.crossOrigin = "anonymous"
        } else {
          videoEl.removeAttribute("crossorigin")
        }
      } catch {
        videoEl.removeAttribute("crossorigin")
      }
    }

    const loadReel = (reel: VideoReel) => {
      if (loadTimeoutId !== null) window.clearTimeout(loadTimeoutId)
      loadedReel = reel
      usingProcedural = false
      videoReady = false
      triedFallbackUrl = false
      reelFinished = false
      screenUniforms.uAccentColor.value.set(reel.accentHex)
      screenUniforms.uTexture.value = videoTexture
      emitTelemetry(0)

      if (!reel.url) {
        if (reel.fallbackUrl) {
          triedFallbackUrl = true
          applyCorsForUrl(reel.fallbackUrl)
          videoEl.src = reel.fallbackUrl
          videoEl.load()
        } else {
          activateProceduralFallback()
          return
        }
      } else {
        videoEl.pause()
        applyCorsForUrl(reel.url)
        videoEl.src = reel.url
        videoEl.load()
      }

      loadTimeoutId = window.setTimeout(() => {
        if (!videoReady) activateProceduralFallback()
      }, 3000)
    }

    const markVideoReady = () => {
      if (videoReady && !usingProcedural) return
      if (loadTimeoutId !== null) {
        window.clearTimeout(loadTimeoutId)
        loadTimeoutId = null
      }
      usingProcedural = false
      videoReady = true
      videoDuration =
        Number.isFinite(videoEl.duration) && videoEl.duration > 0
          ? videoEl.duration
          : PROCEDURAL_DURATION
      screenUniforms.uTexture.value = videoTexture
      videoEl.currentTime = Math.min(
        filmProgressRef.current * videoDuration,
        Math.max(0, videoDuration - 0.05)
      )
      videoTexture.needsUpdate = true
      if (isAutoPlayingRef.current && gatePhaseRef.current === "entered") {
        void videoEl.play().catch(() => {})
      }
      emitTelemetry(videoEl.currentTime)
    }

    const handleVideoError = () => {
      if (!triedFallbackUrl && loadedReel.fallbackUrl) {
        triedFallbackUrl = true
        applyCorsForUrl(loadedReel.fallbackUrl)
        videoEl.src = loadedReel.fallbackUrl
        videoEl.load()
        return
      }
      activateProceduralFallback()
    }

    videoEl.addEventListener("loadedmetadata", markVideoReady)
    videoEl.addEventListener("canplay", markVideoReady)
    videoEl.addEventListener("error", handleVideoError)
    loadReel(activeReel)

    // Camera path down the corridor, up to the painted end poster
    const alleyPath = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2.28, -3.6),
      new THREE.Vector3(0.32, 2.25, -10.5),
      new THREE.Vector3(-0.28, 2.32, -17.5),
      new THREE.Vector3(0, 2.42, -21.2),
      new THREE.Vector3(0, 2.55, -26.4),
    ])

    const gateAnimState = {
      camX: 0,
      camY: GATE_VIEW.y,
      camZ: GATE_VIEW.z,
      lookX: 0,
      lookY: GATE_VIEW.lookY,
      lookZ: 0,
      doorAngle: 0,
      seamOpacity: 0.32,
    }

    let activeTimeline: gsap.core.Timeline | null = null

    const triggerOpenGate = () => {
      activeTimeline?.kill()
      activeTimeline = gsap.timeline({
        onComplete: () => {
          callbacksRef.current.onGateOpened()
        },
      })

      activeTimeline
        .to(gateAnimState, { seamOpacity: 0, duration: 0.45, ease: "power2.out" }, 0)
        .to(
          gateAnimState,
          { doorAngle: 1.85, duration: 1.85, ease: "power3.inOut" },
          0.08
        )
        .to(
          gateAnimState,
          {
            camZ: -3.6,
            camY: 2.28,
            lookZ: -24.0,
            lookY: 2.45,
            duration: 2.4,
            ease: "power2.inOut",
          },
          0.42
        )
    }

    const triggerCloseGate = () => {
      activeTimeline?.kill()
      videoEl.pause()
      activeTimeline = gsap.timeline({
        onComplete: () => {
          callbacksRef.current.onGateClosed()
        },
      })

      activeTimeline
        .to(
          gateAnimState,
          {
            camX: 0,
            camY: GATE_VIEW.y,
            camZ: GATE_VIEW.z,
            lookX: 0,
            lookY: GATE_VIEW.lookY,
            lookZ: 0,
            duration: 1.75,
            ease: "power2.inOut",
          },
          0
        )
        .to(
          gateAnimState,
          { doorAngle: 0, duration: 1.5, ease: "power3.inOut" },
          0.35
        )
        .to(gateAnimState, { seamOpacity: 0.32, duration: 0.45 }, 1.45)
    }

    sceneControllerRef.current = {
      triggerOpenGate,
      triggerCloseGate,
      loadReel,
      syncPaintings,
      setPlaybackRate: (rate: number) => {
        videoEl.playbackRate = rate
      },
      setAutoPlay: (play: boolean) => {
        if (usingProcedural) return
        if (play && gatePhaseRef.current === "entered") {
          if (videoEl.currentTime >= videoDuration - 0.1) {
            videoEl.currentTime = 0
          }
          videoEl.playbackRate = playbackRateRef.current
          void videoEl.play().catch(() => {})
        } else {
          videoEl.pause()
        }
      },
    }

    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 }
    const handlePointerMove = (e: PointerEvent) => {
      if (isMobile) return
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    if (!isMobile) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true })
    }

    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = Math.max(1, container.clientHeight)
      camera.aspect = w / h
      camera.fov = getResponsiveFov(w, h)
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      const pr = Math.min(window.devicePixelRatio, maxPixelRatio)
      renderer.setPixelRatio(pr)
      particleUniforms.uPixelRatio.value = pr
    }
    window.addEventListener("resize", handleResize)

    let isTabVisible = !document.hidden
    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden
      if (isTabVisible) clock.getDelta()
    }
    document.addEventListener("visibilitychange", handleVisibilityChange)

    const clock = new THREE.Clock()
    let smoothedScroll = 0
    let smoothedFilm = 0
    let focusBlend = 0
    let lastSeekTimestamp = 0
    let lastTelemetryTimestamp = 0
    let proceduralTime = 0
    let rafId = 0

    const splinePos = new THREE.Vector3()
    const focusTargetPos = new THREE.Vector3(0, 2.55, -19.2)
    const lookTarget = new THREE.Vector3()

    const animate = () => {
      rafId = window.requestAnimationFrame(animate)
      if (!isTabVisible) return
      const delta = Math.min(clock.getDelta(), 0.05)
      const elapsed = clock.getElapsedTime()

      pointer.smoothX += (pointer.x - pointer.smoothX) * 0.05
      pointer.smoothY += (pointer.y - pointer.smoothY) * 0.05
      
      // Warm torch & lantern flicker
      lanternLight.intensity =
        15.5 + Math.sin(elapsed * 5.2) * 0.85 + Math.cos(elapsed * 8.7) * 0.45
      sconceLights.forEach((light, i) => {
        light.intensity = 12 + Math.sin(elapsed * 4.4 + i * 1.7) * 0.7
      })

      leftDoorPivot.rotation.y = gateAnimState.doorAngle
      rightDoorPivot.rotation.y = -gateAnimState.doorAngle
      seamGlowMat.opacity =
        gateAnimState.seamOpacity * (0.8 + Math.sin(elapsed * 2.1) * 0.2)

      particleUniforms.uTime.value = elapsed
      screenUniforms.uTime.value = elapsed
      paperUniforms.uTime.value = elapsed

      const phase = gatePhaseRef.current

      corridor.update(elapsed, screenUniforms.uReveal.value)
      corridor.setReflectionVisible(phase !== "closed")

      if (phase === "entered") {
        if (seekRequestRef.current !== null) {
          const requestedFilm = Math.max(0, Math.min(1, seekRequestRef.current))
          seekRequestRef.current = null
          smoothedFilm = requestedFilm
          if (!usingProcedural && videoReady && !videoEl.seeking) {
            videoEl.currentTime = Math.min(
              requestedFilm * videoDuration,
              Math.max(0, videoDuration - 0.04)
            )
          } else if (usingProcedural) {
            proceduralTime = requestedFilm * PROCEDURAL_DURATION
          }
        }

        if (isAutoPlayingRef.current) {
          if (!usingProcedural && videoReady) {
            const norm = videoDuration > 0 ? videoEl.currentTime / videoDuration : 0
            smoothedFilm = Math.max(0, Math.min(1, norm))
            callbacksRef.current.onAutoPlayProgress(smoothedFilm)
            if (videoEl.ended || norm >= 0.996) {
              reelFinished = true
              videoEl.currentTime = 0
              void videoEl.play().catch(() => {})
            }
          } else {
            const nextProc = proceduralTime + delta * playbackRateRef.current
            if (nextProc >= PROCEDURAL_DURATION) {
              reelFinished = true
            }
            proceduralTime = nextProc % PROCEDURAL_DURATION
            smoothedFilm = proceduralTime / PROCEDURAL_DURATION
            callbacksRef.current.onAutoPlayProgress(smoothedFilm)
          }
        } else {
          smoothedFilm += (filmProgressRef.current - smoothedFilm) * 0.12
          if (!usingProcedural && videoReady) {
            const targetTime = Math.min(
              smoothedFilm * videoDuration,
              Math.max(0, videoDuration - 0.04)
            )
            const nowMs = performance.now()
            if (
              Math.abs(videoEl.currentTime - targetTime) > 0.025 &&
              !videoEl.seeking &&
              videoEl.readyState >= 2 &&
              nowMs - lastSeekTimestamp > 32
            ) {
              videoEl.currentTime = targetTime
              lastSeekTimestamp = nowMs
            }
          } else if (usingProcedural) {
            proceduralTime = smoothedFilm * PROCEDURAL_DURATION
          }
        }

        if (usingProcedural && procCtx) {
          renderProceduralVideoFrame(
            procCtx,
            procCanvas.width,
            procCanvas.height,
            smoothedFilm
          )
          procTexture.needsUpdate = true
        } else if (videoReady && videoEl.readyState >= 2) {
          videoTexture.needsUpdate = true
        }

        const isLockedAtReel = isAutoPlayingRef.current && !reelFinished
        const targetScroll = isLockedAtReel
          ? Math.min(scrollProgressRef.current, REEL_LOCK_SCROLL)
          : scrollProgressRef.current

        smoothedScroll += (targetScroll - smoothedScroll) * 0.1

        // Visible immediately on entering the alley, ramps to full reveal by 0.22, fades before the Paper Wall (0.66..0.76)
        const fadeIn = THREE.MathUtils.lerp(
          0.35,
          1,
          THREE.MathUtils.smoothstep(smoothedScroll, 0.0, 0.22)
        )
        const fadeOutBeforeWall =
          1 - THREE.MathUtils.smoothstep(smoothedScroll, 0.66, 0.76)
        screenUniforms.uReveal.value = cinemaFocusRef.current
          ? 1
          : fadeIn * fadeOutBeforeWall
        screenUniforms.uScrollProgress.value = smoothedFilm
        videoScreenMesh.visible = screenUniforms.uReveal.value > 0.01

        // Burning Paper Wall ignites & burns off across scrollProgress 0.75..0.95
        const burnProgress = THREE.MathUtils.smoothstep(smoothedScroll, 0.75, 0.95)
        paperUniforms.uBurn.value = burnProgress
        paperWallMesh.visible = burnProgress < 0.995
        burnLight.intensity =
          burnProgress > 0.01 && burnProgress < 0.96
            ? Math.sin(burnProgress * Math.PI) * (16 + Math.sin(elapsed * 16) * 4)
            : 0

        alleyPath.getPointAt(
          Math.max(0, Math.min(1, smoothedScroll)),
          splinePos
        )
        focusBlend += ((cinemaFocusRef.current ? 1 : 0) - focusBlend) * 0.07

        const targetCamX =
          THREE.MathUtils.lerp(splinePos.x, focusTargetPos.x, focusBlend) +
          pointer.smoothX * (0.24 * (1 - focusBlend * 0.65))
        const targetCamY =
          THREE.MathUtils.lerp(splinePos.y, focusTargetPos.y, focusBlend) -
          pointer.smoothY * 0.12
        const targetCamZ = THREE.MathUtils.lerp(splinePos.z, focusTargetPos.z, focusBlend)

        camera.position.x += (targetCamX - camera.position.x) * 0.1
        camera.position.y += (targetCamY - camera.position.y) * 0.1
        camera.position.z += (targetCamZ - camera.position.z) * 0.1

        const targetLookZ = cinemaFocusRef.current ? -24.5 : -32.0
        lookTarget.set(
          pointer.smoothX * 0.35,
          2.6 - pointer.smoothY * 0.18,
          targetLookZ
        )
        camera.lookAt(lookTarget)

        const nowMs = performance.now()
        if (nowMs - lastTelemetryTimestamp > 55) {
          lastTelemetryTimestamp = nowMs
          const curTime = usingProcedural ? proceduralTime : videoEl.currentTime || 0
          emitTelemetry(curTime)
        }
      } else {
        screenUniforms.uReveal.value = 0
        videoScreenMesh.visible = false
        paperUniforms.uBurn.value = 0
        paperWallMesh.visible = true
        burnLight.intensity = 0

        const parallaxScale = phase === "closed" ? 0.25 : 0.08
        camera.position.set(
          gateAnimState.camX + pointer.smoothX * parallaxScale,
          gateAnimState.camY - pointer.smoothY * (parallaxScale * 0.55),
          gateAnimState.camZ
        )
        lookTarget.set(
          gateAnimState.lookX + pointer.smoothX * 0.12,
          gateAnimState.lookY - pointer.smoothY * 0.08,
          gateAnimState.lookZ
        )
        camera.lookAt(lookTarget)
      }

      visitorLight.position.set(
        camera.position.x,
        camera.position.y + 0.9,
        camera.position.z - 0.4
      )
      renderer.render(scene, camera)
    }

    rafId = window.requestAnimationFrame(animate)

    return () => {
      window.cancelAnimationFrame(rafId)
      if (loadTimeoutId !== null) window.clearTimeout(loadTimeoutId)
      activeTimeline?.kill()
      window.removeEventListener("pointermove", handlePointerMove)
      window.removeEventListener("resize", handleResize)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      videoEl.removeEventListener("loadedmetadata", markVideoReady)
      videoEl.removeEventListener("canplay", markVideoReady)
      videoEl.removeEventListener("error", handleVideoError)
      videoEl.pause()
      videoEl.removeAttribute("src")
      videoEl.load()
      corridor.dispose()
      videoTexture.dispose()
      procTexture.dispose()
      leftDoorTex.map.dispose()
      leftDoorTex.bumpMap.dispose()
      leftDoorTex.roughnessMap.dispose()
      rightDoorTex.map.dispose()
      rightDoorTex.bumpMap.dispose()
      rightDoorTex.roughnessMap.dispose()
      endPosterTex.dispose()
      posterResources.forEach((r) => r.dispose())
      screenGeometry.dispose()
      screenMaterial.dispose()
      paperGeo.dispose()
      paperMat.dispose()
      particleGeo.dispose()
      particleMat.dispose()
      envRT.dispose()
      pmremGenerator.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const ctrl = sceneControllerRef.current
    const prev = prevGatePhaseRef.current
    prevGatePhaseRef.current = gatePhase
    if (!ctrl) return
    if (gatePhase === "opening" && prev !== "opening") {
      ctrl.triggerOpenGate()
    } else if (gatePhase === "closed" && prev !== "closed") {
      ctrl.triggerCloseGate()
    }
  }, [gatePhase])

  useEffect(() => {
    if (prevReelIdRef.current === activeReel.id) return
    prevReelIdRef.current = activeReel.id
    sceneControllerRef.current?.loadReel(activeReel)
  }, [activeReel])

  useEffect(() => {
    sceneControllerRef.current?.syncPaintings(paintings)
  }, [paintings])

  useEffect(() => {
    sceneControllerRef.current?.setPlaybackRate(playbackRate)
    sceneControllerRef.current?.setAutoPlay(isAutoPlaying)
  }, [isAutoPlaying, playbackRate])

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 h-lvh  bg-[#2a0f2e]"
      aria-label="Walk-through 3D corridor of a painted haveli and cinema"
    />
  )
}
