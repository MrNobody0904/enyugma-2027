import * as THREE from "three"
import { Water } from "three/examples/jsm/objects/Water2.js"

const LEAF_COLORS = [
  "#d7e7a4",
  "#b7d27a",
  "#8fbb58",
  "#5e9a45",
  "#3d7a42",
  "#2c6240",
  "#1d4a34",
  "#6aa878",
  "#c6d98a",
  "#4e8f6a",
]

const BLOOM_COLORS = [
  "#fff8f6",
  "#f7d0d8",
  "#f4e7a6",
  "#f3b7c6",
  "#fffdf8",
  "#e7a3b6",
  "#f6efc4",
  "#fde8ef",
]

const PAD_COLORS = ["#2c7a46", "#1b5a36", "#3c8c4e", "#246640", "#4e9a4c", "#174a32", "#5ea85a"]

const PAINTING_Z = [-7.5, -10.5, -14.5, -18.5, -22.5, -26.5]

interface Sprig {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
  sx: number
  sy: number
  sz: number
  phase: number
}

function makeRng(seed: number) {
  let value = seed >>> 0
  return () => {
    value = (value + 0x6d2b79f5) | 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function blocksPainting(x: number, z: number) {
  if (Math.abs(x) < 2.65) return false
  return PAINTING_Z.some((pz) => Math.abs(z - pz) < 1.5)
}

function paintLeafTuft() {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext("2d")
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const drawLeaf = (rot: number, ox: number, oy: number, scale: number, tilt: string) => {
    ctx.save()
    ctx.translate(128 + ox, 128 + oy)
    ctx.rotate(rot)
    ctx.scale(scale, scale)
    ctx.beginPath()
    ctx.moveTo(0, -78)
    ctx.bezierCurveTo(46, -28, 40, 36, 0, 84)
    ctx.bezierCurveTo(-40, 36, -46, -28, 0, -78)
    ctx.closePath()
    const gradient = ctx.createLinearGradient(0, -78, 18, 84)
    gradient.addColorStop(0, "#f4f8e4")
    gradient.addColorStop(0.42, tilt)
    gradient.addColorStop(1, "#9eb489")
    ctx.fillStyle = gradient
    ctx.fill()
    ctx.strokeStyle = "rgba(255,255,240,0.45)"
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(0, -62)
    ctx.quadraticCurveTo(4, 10, 0, 70)
    ctx.stroke()
    ctx.restore()
  }

  drawLeaf(-0.7, -28, 16, 1, "#d5e6b0")
  drawLeaf(0.45, 26, 6, 0.92, "#e7f2c8")
  drawLeaf(0.08, 2, -18, 1.12, "#f7fbe8")
  drawLeaf(1.15, 10, 28, 0.72, "#c9ddb0")
  drawLeaf(-1.2, -8, 30, 0.64, "#e4efcc")

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function paintReed() {
  const canvas = document.createElement("canvas")
  canvas.width = 64
  canvas.height = 256
  const ctx = canvas.getContext("2d")
  if (!ctx) return new THREE.CanvasTexture(canvas)
  const gradient = ctx.createLinearGradient(0, 0, 0, 256)
  gradient.addColorStop(0, "rgba(236,244,196,0)")
  gradient.addColorStop(0.18, "rgba(214,228,150,0.95)")
  gradient.addColorStop(1, "rgba(92,122,64,0.9)")
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.moveTo(32, 8)
  ctx.bezierCurveTo(48, 80, 44, 170, 30, 250)
  ctx.bezierCurveTo(24, 170, 18, 80, 32, 8)
  ctx.fill()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function paintLilyPad() {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext("2d")
  if (!ctx) return new THREE.CanvasTexture(canvas)

  ctx.clearRect(0, 0, 256, 256)
  ctx.beginPath()
  ctx.moveTo(128, 128)
  ctx.arc(128, 128, 112, 0.42, Math.PI * 2 - 0.08)
  ctx.closePath()
  const gradient = ctx.createRadialGradient(116, 108, 12, 128, 128, 112)
  gradient.addColorStop(0, "#e7f6c8")
  gradient.addColorStop(0.45, "#7dbe62")
  gradient.addColorStop(1, "#1d5a34")
  ctx.fillStyle = gradient
  ctx.fill()

  ctx.strokeStyle = "rgba(232, 246, 190, 0.35)"
  ctx.lineWidth = 1.2
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(128, 128)
    ctx.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function createRippleNormal(seed: number) {
  const size = 256
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  const image = ctx?.createImageData(size, size)
  if (!ctx || !image) return new THREE.CanvasTexture(canvas)
   const rng1 = makeRng(1)
  const rng2=makeRng(232)
  const rng3 = makeRng(24)
  const heightAt = (x: number, y: number) => {
    const u = x / size
    const v = y / size
    return (
      Math.sin((u * 4.0 + seed) * Math.PI * 2)*rng1() * 0.55 +
      Math.sin((v * 3.2 + u * 1.4) * Math.PI * 2)*rng2() * 0.35 +
      Math.sin((u * 9.0 + v * 7.0 + seed) * Math.PI * 2)*rng2() * 0.18 +
      Math.sin((u * 2.0 - v * 5.0) * Math.PI * 2) *rng3()* 0.22
    )
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hl = heightAt(x - 1, y)
      const hr = heightAt(x + 1, y)
      const hd = heightAt(x, y - 1)
      const hu = heightAt(x, y + 1)
      const dx = (hl - hr) * 1.6
      const dy = (hd - hu) * 1.6
      const normal = new THREE.Vector3(dx, dy, 1).normalize()
      const i = (y * size + x) * 4
      image.data[i] = Math.round((normal.x * 0.5 + 0.5) * 255)
      image.data[i + 1] = Math.round((normal.y * 0.5 + 0.5) * 255)
      image.data[i + 2] = Math.round((normal.z * 0.5 + 0.5) * 255)
      image.data[i + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  return texture
}

function buildBloomGeometry() {
  const parts: THREE.BufferGeometry[] = []
  const petal = new THREE.SphereGeometry(0.1, 10, 8)
  petal.scale(0.62, 0.2, 1.55)

  const pushPetal = (count: number, radius: number, lift: number, tilt: number, scale: number) => {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const copy = petal.clone()
      const matrix = new THREE.Matrix4()
      matrix.makeTranslation(Math.cos(angle) * radius, lift, Math.sin(angle) * radius)
      matrix.multiply(new THREE.Matrix4().makeRotationY(angle))
      matrix.multiply(new THREE.Matrix4().makeRotationX(tilt))
      matrix.multiply(new THREE.Matrix4().makeScale(scale, scale, scale))
      copy.applyMatrix4(matrix)
      parts.push(copy.toNonIndexed())
    }
  }

  pushPetal(8, 0.09, 0.035, -0.58, 1)
  pushPetal(6, 0.045, 0.055, -0.95, 0.72)

  let vertexCount = 0
  for (const part of parts) vertexCount += part.attributes.position.count
  const positions = new Float32Array(vertexCount * 3)
  const normals = new Float32Array(vertexCount * 3)
  let offset = 0
  for (const part of parts) {
    const position = part.attributes.position.array as Float32Array
    const normal = part.attributes.normal.array as Float32Array
    positions.set(position, offset * 3)
    normals.set(normal, offset * 3)
    offset += part.attributes.position.count
    part.dispose()
  }
  petal.dispose()

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3))
  return geometry
}

function organicPadGeometry() {
  const geometry = new THREE.CircleGeometry(1, 20)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const angle = Math.atan2(y, x)
    const radius = Math.hypot(x, y)
    if (radius < 0.001) {
      position.setZ(i, 0.02)
      continue
    }
    const shaped = radius * (0.9 + 0.1 * Math.sin(angle * 5 + 0.6))
    const slit = Math.abs(((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - 0.4)
    const notch = slit < 0.28 ? 0.72 + slit : 1
    position.setXY(i, Math.cos(angle) * shaped * notch, Math.sin(angle) * shaped * notch)
    position.setZ(i, Math.sin(angle * 3) * 0.025 * radius + (1 - radius) * 0.03)
  }
  geometry.rotateX(-Math.PI / 2)
  geometry.computeVertexNormals()
  return geometry
}

function fillInstances(
  mesh: THREE.InstancedMesh,
  sprigs: Sprig[],
  colors: string[],
  rng: () => number
) {
  const dummy = new THREE.Object3D()
  const color = new THREE.Color()
  for (let i = 0; i < sprigs.length; i++) {
    const sprig = sprigs[i]
    dummy.position.set(sprig.x, sprig.y, sprig.z)
    dummy.rotation.set(sprig.rx, sprig.ry, sprig.rz)
    dummy.scale.set(sprig.sx, sprig.sy, sprig.sz)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
    color.set(colors[Math.floor(rng() * colors.length)] ?? colors[0])
    mesh.setColorAt(i, color)
  }
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.frustumCulled = false
}

function sway(mesh: THREE.InstancedMesh, sprigs: Sprig[], time: number, amount: number) {
  const dummy = new THREE.Object3D()
  for (let i = 0; i < sprigs.length; i++) {
    const sprig = sprigs[i]
    const wave = Math.sin(time * 0.65 + sprig.phase)
    dummy.position.set(sprig.x, sprig.y + wave * 0.012, sprig.z)
    dummy.rotation.set(sprig.rx + wave * amount, sprig.ry, sprig.rz + wave * amount * 0.6)
    dummy.scale.set(sprig.sx, sprig.sy, sprig.sz)
    dummy.updateMatrix()
    mesh.setMatrixAt(i, dummy.matrix)
  }
  mesh.instanceMatrix.needsUpdate = true
}

function createSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorld = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec3 direction = normalize(vWorld - vec3(0.0, 1.6, -14.0));
        float height = direction.y;
        vec3 deep = vec3(0.09, 0.24, 0.23);
        vec3 horizon = vec3(0.84, 0.88, 0.78);
        vec3 warm = vec3(0.97, 0.84, 0.67);
        vec3 zenith = vec3(0.49, 0.68, 0.88);
        vec3 color = mix(deep, horizon, smoothstep(-0.42, 0.04, height));
        float warmth = smoothstep(-0.04, 0.08, height) * (1.0 - smoothstep(0.1, 0.28, height));
        color = mix(color, warm, warmth * 0.85);
        color = mix(color, zenith, smoothstep(0.02, 0.62, height));
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  })
  const sky = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 20), material)
  sky.position.set(0, 6, -12)
  sky.frustumCulled = false
  sky.renderOrder = -2
  return sky
}

export interface MonetGardenHandle {
  object: THREE.Group
  update: (time: number) => void
  dispose: () => void
}

export function createMonetGarden(): MonetGardenHandle {
  const rng = makeRng(2027)
  const root = new THREE.Group()
  root.name = "monet-garden"

  const normalMap0 = createRippleNormal(0.15)
  const normalMap1 = createRippleNormal(1.7)
  const water = new Water(new THREE.PlaneGeometry(8.15, 33.4), {
    color: "#e4f4ee",
    scale: 8,
    flowDirection: new THREE.Vector2(0.15, 1),
    flowSpeed: 0.12,
    reflectivity: 0.72,
    clipBias: 0.02,
    textureWidth: 1024,
    textureHeight: 1024,
    normalMap0,
    normalMap1,
  })
  water.rotation.x = -Math.PI / 2
  water.position.set(0, 0.025, -17.9)
  water.renderOrder = 2
  root.add(water)

  const sky = createSky()
  root.add(sky)

  const tuftMap = paintLeafTuft()
  const reedMap = paintReed()
  const padMap = paintLilyPad()

  const foliageMat = new THREE.MeshStandardMaterial({
    map: tuftMap,
    roughness: 0.72,
    metalness: 0,
    alphaTest: 0.28,
    side: THREE.DoubleSide,
  })
  const reedMat = new THREE.MeshStandardMaterial({
    map: reedMap,
    roughness: 0.8,
    metalness: 0,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
  })
  const padMat = new THREE.MeshStandardMaterial({
    map: padMap,
    roughness: 0.42,
    metalness: 0.04,
    side: THREE.DoubleSide,
  })
  const petalMat = new THREE.MeshStandardMaterial({
    color: "#fffaf7",
    roughness: 0.38,
    metalness: 0.02,
  })
  const heartMat = new THREE.MeshStandardMaterial({
    color: "#f2d15a",
    roughness: 0.46,
    metalness: 0.05,
    emissive: "#6a4a12",
    emissiveIntensity: 0.08,
  })

  const bank: Sprig[] = []
  const canopy: Sprig[] = []
  const gateSide: Sprig[] = []
  const reeds: Sprig[] = []

  for (let i = 0; i < 150; i++) {
    for (const side of [-1, 1]) {
      const z = -1.6 - rng() * 31.2
      const x = side * (2.25 + Math.pow(rng(), 0.55) * 1.95)
      if (blocksPainting(x, z)) continue
      const y = 0.15 + Math.pow(rng(), 0.7) * 3.6
      const scale = 0.7 + rng() * 1.35
      bank.push({
        x,
        y,
        z,
        rx: (rng() - 0.5) * 0.9,
        ry: rng() * Math.PI * 2,
        rz: side * (0.15 + rng() * 0.45),
        sx: scale,
        sy: scale * (0.85 + rng() * 0.4),
        sz: 1,
        phase: rng() * Math.PI * 2,
      })
    }
  }

  for (let i = 0; i < 46; i++) {
    for (const side of [-1, 1]) {
      const z = -2.2 - rng() * 29
      const reach = 1.05 + rng() * 1.7
      canopy.push({
        x: side * reach,
        y: 3.15 + rng() * 1.7,
        z,
        rx: 0.9 + rng() * 0.45,
        ry: rng() * Math.PI * 2,
        rz: side * (0.8 + rng() * 0.5),
        sx: 0.85 + rng() * 0.7,
        sy: 1.3 + rng() * 1.1,
        sz: 1,
        phase: rng() * Math.PI * 2,
      })
    }
  }

  for (let i = 0; i < 28; i++) {
    for (const side of [-1, 1]) {
      const x = side * (2.35 + rng() * 1.15)
      gateSide.push({
        x,
        y: 0.2 + rng() * (Math.abs(x) > 3 ? 3.1 : 2.15),
        z: 0.55 + rng() * 0.85,
        rx: (rng() - 0.5) * 0.5,
        ry: rng() * Math.PI * 2,
        rz: side * 0.25,
        sx: 0.55 + rng() * 0.75,
        sy: 0.7 + rng() * 0.85,
        sz: 1,
        phase: rng() * Math.PI * 2,
      })
    }
  }

  for (let i = 0; i < 70; i++) {
    for (const side of [-1, 1]) {
      const z = -2.4 - rng() * 29.5
      const x = side * (1.85 + rng() * 0.7)
      if (blocksPainting(x, z)) continue
      const height = 0.7 + rng() * 1.15
      reeds.push({
        x,
        y: height * 0.5,
        z,
        rx: 0,//(rng() - 0.5) * 0.25,
        ry: 0,//rng() * Math.PI,
        rz: 0,//side * (0.08 + rng() * 0.18),
        sx: 0.28 + rng() * 0.2,
        sy: height,
        sz: 1,
        phase: rng() * Math.PI * 2,
      })
    }
  }

  const tuftGeo = new THREE.PlaneGeometry(1.15, 1.15)
  const reedGeo = new THREE.PlaneGeometry(0.28, 1)
  const bankMesh = new THREE.InstancedMesh(tuftGeo, foliageMat, bank.length)
  const canopyMesh = new THREE.InstancedMesh(tuftGeo, foliageMat, canopy.length)
  const gateMesh = new THREE.InstancedMesh(tuftGeo, foliageMat, gateSide.length)
  const reedMesh = new THREE.InstancedMesh(reedGeo, reedMat, reeds.length)
  fillInstances(bankMesh, bank, LEAF_COLORS, rng)
  fillInstances(canopyMesh, canopy, LEAF_COLORS, rng)
  fillInstances(gateMesh, gateSide, LEAF_COLORS, rng)
  fillInstances(reedMesh, reeds, ["#d5e4a4", "#9bb86a", "#6e9450", "#c6d48a"], rng)
  // root.add(bankMesh, canopyMesh, gateMesh, reedMesh)

  const padSprigs: Sprig[] = []
  for (let i = 0; i < 64; i++) {
    const side = rng() < 0.5 ? -1 : 1
    const lane = rng()
    const x = lane < 0.16 ? (rng() - 0.5) * 1.15 : side * (0.4 + rng() * 1.45)
    const z = -3.5 
    const scale = 0.28 + rng() * (lane < 0.16 ? 0.28 : 0.48)
    padSprigs.push({
      x,
      y: 0.045,
      z,
      rx: 0,//(rng() - 0.5) * 0.08,
      ry: 0,//rng() * Math.PI * 2,
      rz: 0,// (rng() - 0.5) * 0.08,
      sx: scale,
      sy: 1,
      sz: scale * (0.92 + rng() * 0.16),
      phase: rng() * Math.PI * 2,
    })
  }

  const bloomSprigs: Sprig[] = []
  padSprigs.forEach((pad, index) => {
    if (index % 3 !== 0 && rng() > 0.28) return
    const scale = 0.55 + rng() * 0.55
    bloomSprigs.push({
      ...pad,
      y: pad.y + 0.02,
      sx: scale,
      sy: scale,
      sz: scale,
      rx: 0,
      rz: 0,
    })
  })

  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1
    bloomSprigs.push({
      x: side * (2.45 + rng() * 0.7),
      y: 0.85 + rng() * 0.9,
      z: -4 - rng() * 24,
      rx: 0, //(rng() - 0.5) * 0.4,
      ry: 0,//rng() * Math.PI * 2,
      rz: side * 0.2,
      sx: 0.7 + rng() * 0.45,
      sy: 0.7 + rng() * 0.45,
      sz: 0.7 + rng() * 0.45,
      phase: rng() * Math.PI * 2,
    })
  }

  const padMesh = new THREE.InstancedMesh(organicPadGeometry(), padMat, padSprigs.length)
  const bloomGeo = buildBloomGeometry()
  const bloomMesh = new THREE.InstancedMesh(bloomGeo, petalMat, bloomSprigs.length)
  const heartGeo = new THREE.SphereGeometry(0.045, 10, 8)
  heartGeo.translate(0, 0.075, 0)
  const heartMesh = new THREE.InstancedMesh(heartGeo, heartMat, bloomSprigs.length)
  fillInstances(padMesh, padSprigs, PAD_COLORS, rng)
  fillInstances(bloomMesh, bloomSprigs, BLOOM_COLORS, rng)
  fillInstances(heartMesh, bloomSprigs, ["#f6d86a"], rng)
  // root.add(padMesh, bloomMesh, heartMesh)

  const update = (time: number) => {
    sway(bankMesh, bank, time, 0.045)
    sway(canopyMesh, canopy, time, 0.07)
    sway(gateMesh, gateSide, time, 0.03)
    sway(reedMesh, reeds, time, 0.09)
    sway(padMesh, padSprigs, time, 0.02)
    sway(bloomMesh, bloomSprigs, time, 0.015)
    sway(heartMesh, bloomSprigs, time, 0.015)
  }

  const dispose = () => {
    const material = water.material as THREE.ShaderMaterial
    const reflection = material.uniforms?.tReflectionMap?.value as THREE.Texture | undefined
    const refraction = material.uniforms?.tRefractionMap?.value as THREE.Texture | undefined
    reflection?.dispose()
    refraction?.dispose()
    material.dispose()
    water.geometry.dispose()
    normalMap0.dispose()
    normalMap1.dispose()
    tuftMap.dispose()
    reedMap.dispose()
    padMap.dispose()
    foliageMat.dispose()
    reedMat.dispose()
    padMat.dispose()
    petalMat.dispose()
    heartMat.dispose()
    tuftGeo.dispose()
    reedGeo.dispose()
    padMesh.geometry.dispose()
    bloomGeo.dispose()
    heartGeo.dispose()
    sky.geometry.dispose()
    ;(sky.material as THREE.Material).dispose()
  }

  return { object: root, update, dispose }
}
