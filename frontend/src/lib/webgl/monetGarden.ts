import * as THREE from "three"
import { Reflector } from "three/examples/jsm/objects/Reflector.js"

function createSeamlessRippleNormal(size = 256): THREE.DataTexture {
  const heights = new Float32Array(size * size)
  // Integer frequencies guarantee 100% seamless tiling on [0, 1)
  const waves = [
    { kx: 1, ky: 2, amp: 0.40, phase: 0.3 },
    { kx: -2, ky: 1, amp: 0.34, phase: 1.7 },
    { kx: 3, ky: -2, amp: 0.22, phase: 3.1 },
    { kx: 2, ky: 4, amp: 0.15, phase: 0.9 },
    { kx: -5, ky: 3, amp: 0.09, phase: 2.4 },
    { kx: 6, ky: -5, amp: 0.05, phase: 4.2 },
  ]

  const twoPi = Math.PI * 2
  for (let y = 0; y < size; y++) {
    const v = y / size
    for (let x = 0; x < size; x++) {
      const u = x / size
      let h = 0
      for (let i = 0; i < waves.length; i++) {
        const w = waves[i]
        h += Math.sin(twoPi * (w.kx * u + w.ky * v) + w.phase) * w.amp
      }
      heights[y * size + x] = h
    }
  }

  const data = new Uint8Array(size * size * 4)
  const strength = 4.2
  for (let y = 0; y < size; y++) {
    const yD = (y - 1 + size) % size
    const yU = (y + 1) % size
    for (let x = 0; x < size; x++) {
      const xL = (x - 1 + size) % size
      const xR = (x + 1) % size
      const dx = (heights[y * size + xL] - heights[y * size + xR]) * strength
      const dy = (heights[yD * size + x] - heights[yU * size + x]) * strength
      const invLen = 1 / Math.hypot(dx, dy, 1)
      const i = (y * size + x) * 4
      data[i] = Math.round((dx * invLen * 0.5 + 0.5) * 255)
      data[i + 1] = Math.round((dy * invLen * 0.5 + 0.5) * 255)
      data[i + 2] = Math.round((invLen * 0.5 + 0.5) * 255)
      data[i + 3] = 255
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.magFilter = THREE.LinearFilter
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export interface MonetGardenHandle {
  object: THREE.Group
  update: (time: number) => void
  setWaterVisible: (visible: boolean) => void
  dispose: () => void
}

export function createMonetGarden(options?: {
  reflectorSize?: number
}): MonetGardenHandle {
  const reflectorSize = options?.reflectorSize ?? 512
  const root = new THREE.Group()
  root.name = "monet-garden"

  const width = 8.15
  const depth = 64.4
  const waterGeo = new THREE.PlaneGeometry(width, depth)
  // Fix UV aspect ratio so ripples are circular instead of stretched ~4x along Z
  const uv = waterGeo.attributes.uv
  const aspect = depth / width
  for (let i = 0; i < uv.count; i++) {
    uv.setY(i, uv.getY(i) * aspect)
  }
  uv.needsUpdate = true

  const rippleNormal = createSeamlessRippleNormal(128)

   const waterShader = {
    uniforms: {
      color: { value: new THREE.Color("#ffffff") },
      tDiffuse: { value: null },
      textureMatrix: { value: new THREE.Matrix4() },
      uNormalMap: { value: rippleNormal },
      uTime: { value: 0 },
      uScale: { value: 2.0 },
      uNormalStrength: { value: 0.14 },
      uDistortion: { value: 0.08 },
      uWaterDepth: { value: 1.9 },  // Optical depth — higher = deeper & darker
      uMinOpacity: { value: 0.82 }, // Floor on opacity even looking straight down
    },

    vertexShader: /* glsl */ `
      uniform mat4 textureMatrix;
      varying vec4 vReflectCoord;
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        vReflectCoord = textureMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform sampler2D uNormalMap;
      uniform float uTime;
      uniform float uScale;
      uniform float uNormalStrength;
      uniform float uDistortion;
      uniform float uWaterDepth;
      uniform float uMinOpacity;
      varying vec4 vReflectCoord;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 uv0 = vUv * uScale + vec2(uTime * 0.028, uTime * 0.036);
        vec2 uv1 = (mat2(0.8, -0.6, 0.6, 0.8) * vUv) * (uScale * 1.53)
                 + vec2(-uTime * 0.022, uTime * 0.029);

        vec3 n0 = texture2D(uNormalMap, uv0).xyz * 2.0 - 1.0;
        vec3 n1 = texture2D(uNormalMap, uv1).xyz * 2.0 - 1.0;
        vec2 n1xy = mat2(0.8, 0.6, -0.6, 0.8) * n1.xy;
        vec3 normal = normalize(vec3(
          (n0.x + n1xy.x) * uNormalStrength,
          1.0,
          (n0.y + n1xy.y) * uNormalStrength
        ));

        vec2 baseUv = vReflectCoord.xy / max(vReflectCoord.w, 0.0001);
        float distAtten = 1.0 / (1.0 + vReflectCoord.w * 0.025);
        vec2 shifted = baseUv + normal.xz * uDistortion * distAtten;
        vec2 reflUv = clamp(1.0 - abs(1.0 - mod(shifted, 2.0)), 0.002, 0.998);
        vec3 refl = texture2D(tDiffuse, reflUv).rgb;

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        // Flat surface angle for optical water-column thickness
        float viewAngle = max(viewDir.y, 0.08);
        float cosTheta = clamp(dot(viewDir, normal), 0.0, 1.0);
        // Stronger grazing reflection so the surface reads deeper across the alley
        float fresnel = 0.12 + 0.88 * pow(1.0 - cosTheta, 3.0);

        // Beer-Lambert absorption: reds fade faster than greens/blues
        float opticalDepth = uWaterDepth / viewAngle;
        vec3 absorption = exp(-opticalDepth * vec3(1.8, 1.15, 1.0));
        float transmittance = (absorption.r + absorption.g + absorption.b) / 3.0;
        float alpha = clamp(max(1.0 - transmittance, uMinOpacity), 0.0, 0.99);

        // Deep emerald-slate gradient with subtle highlights along ripple crests
        vec3 shallowBody = vec3(0.014, 0.032, 0.030);
        vec3 deepBody = vec3(0.004, 0.010, 0.012);
        vec3 waterBody = mix(deepBody, shallowBody, absorption);
        float crest = clamp(length(normal.xz) * 1.8, 0.0, 1.0);
        waterBody += vec3(0.008, 0.018, 0.016) * crest;

        vec3 sheen = vec3(1.0, 0.78, 0.52)
          * pow(max(dot(reflect(-normalize(vec3(0.0, 0.5, -1.0)), normal), viewDir), 0.0), 42.0)
          * 0.42;

        vec3 color = mix(waterBody, refl, fresnel) + sheen;

        gl_FragColor = vec4(color, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  }

  const water = new Reflector(waterGeo, {
    clipBias: 0.003,
    textureWidth: reflectorSize,
    textureHeight: reflectorSize,
    shader: waterShader,
  })
  const waterMat = water.material as THREE.ShaderMaterial
  waterMat.transparent = true
  waterMat.depthWrite = false

  water.rotation.x = -Math.PI / 2
  water.position.set(0, 0.025, -17.9)
  water.renderOrder = 2
  root.add(water)

  const update = (time: number) => {
    waterMat.uniforms.uTime.value = time
  }

  const setWaterVisible = (visible: boolean) => {
    water.visible = visible
  }

  const dispose = () => {
    water.getRenderTarget().dispose()
    waterMat.dispose()
    waterGeo.dispose()
    rippleNormal.dispose()
  }

  return { object: root, update, setWaterVisible, dispose }
}
