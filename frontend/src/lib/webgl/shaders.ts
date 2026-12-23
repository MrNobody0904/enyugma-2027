// Marigold petals: they sink slowly, sway, and tumble as they fall
export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  varying float vSpin;
  varying float vTone;

  void main() {
    vec3 pos = position;
    pos.y = mod(pos.y - uTime * (0.1 + 0.05 * aScale) + aPhase, 5.6);
    pos.x += sin(uTime * 0.6 + aPhase * 3.0) * 0.28;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (46.0 / max(1.2, -mvPosition.z));

    vSpin = uTime * (0.5 + 0.3 * aScale) + aPhase * 4.0;
    vTone = fract(aPhase * 7.3);
    // Fade petals in and out at the ends of the fall, and close to the lens
    vAlpha = smoothstep(0.0, 0.5, pos.y) * smoothstep(5.6, 5.0, pos.y)
      * smoothstep(0.8, 2.2, -mvPosition.z);
  }
`

export const particleFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  varying float vSpin;
  varying float vTone;

  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float c = cos(vSpin);
    float s = sin(vSpin);
    p = mat2(c, -s, s, c) * p;
    p.x /= 0.45 + 0.35 * abs(sin(vSpin * 1.3));
    float petal = length(p * vec2(1.25, 1.0 + p.y * 0.9));
    float mask = 1.0 - smoothstep(0.4, 0.46, petal);
    if (mask < 0.02) discard;
    vec3 color = mix(uColor, vec3(1.0, 0.78, 0.2), vTone) * (0.82 + 0.5 * (0.5 - p.y));
    gl_FragColor = vec4(color, mask * vAlpha);
  }
`

export const videoScreenVertexShader = /* glsl */ `
  uniform float uCurve;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float centeredX = (uv.x - 0.5) * 2.0;
    pos.z += (centeredX * centeredX) * uCurve;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const videoScreenFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uReveal;
  uniform float uScrollProgress;
  uniform vec3 uAccentColor;
  uniform sampler2D uCurtain;
  uniform float uOpen;
  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec4 tex = texture2D(uTexture, uv);

    // Stage curtain: two halves that slide apart as uOpen goes 0 to 1
    float edge = 0.5 * (1.0 - uOpen);
    vec3 left = texture2D(uCurtain, vec2(uv.x + 0.5 * uOpen, uv.y)).rgb;
    vec3 right = texture2D(uCurtain, vec2(uv.x - 0.5 * uOpen, uv.y)).rgb;
    tex.rgb = mix(tex.rgb, left, step(uv.x, edge));
    tex.rgb = mix(tex.rgb, right, step(1.0 - edge, uv.x));

    // Subtle warm lantern grade
    vec3 warmShift = mix(
      tex.rgb,
      tex.rgb * vec3(1.06, 1.0, 0.91) + uAccentColor * 0.04,
      uScrollProgress * 0.4
    );

    float vigX = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
    float vigY = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.94, vUv.y);
    float vignette = vigX * vigY;

    vec3 finalColor = mix(vec3(0.16, 0.03, 0.05), warmShift, vignette);
    finalColor += uAccentColor * (1.0 - vignette) * 0.14 * uReveal;

    gl_FragColor = vec4(finalColor, uReveal * (0.86 + 0.14 * vignette));
  }
`

export const burningPaperVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uBurn;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Subtle parchment ripple from heat rising as burn progresses
    float ripple = sin(uv.x * 8.0 + uTime * 2.2) * cos(uv.y * 6.0 - uTime * 1.7);
    pos.z += ripple * (0.02 + uBurn * 0.09);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

export const burningPaperFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uBurn;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec4 paperTex = texture2D(uTexture, vUv);

    // Organic burn pattern radiating from center-lower focal ignition point outward
    vec2 centered = (vUv - vec2(0.5, 0.44)) * vec2(1.15, 0.95);
    float radial = length(centered);
    float n = fbm(vUv * 5.8 + vec2(0.0, -uTime * 0.08));
    float detail = fbm(vUv * 16.0 + vec2(uTime * 0.12, -uTime * 0.18));

    // Burn field: lower values ignite first
    float field = radial * 0.68 + n * 0.48 + detail * 0.12;
    float threshold = uBurn * 1.38 - 0.08;
    float diff = field - threshold;

    if (diff < 0.0) {
      discard;
    }

    // Glowing ember & flame rim
    float emberWidth = 0.042;
    float charWidth = 0.115;

    vec3 basePaper = paperTex.rgb;
    // Warm flickering torchlight center glow on intact paper
    float centerLamp = exp(-radial * 2.1) * (0.22 + 0.06 * sin(uTime * 4.5));
    basePaper += vec3(0.95, 0.65, 0.28) * centerLamp;

    if (uBurn > 0.005 && diff < charWidth) {
      float charFactor = 1.0 - smoothstep(0.0, charWidth, diff);
      vec3 scorched = mix(basePaper, vec3(0.04, 0.025, 0.018), charFactor * 0.94);

      if (diff < emberWidth) {
        float flame = 1.0 - smoothstep(0.0, emberWidth, diff);
        float flicker = 0.78 + 0.22 * sin(uTime * 18.0 + detail * 14.0);
        vec3 fireColor = mix(
          vec3(0.95, 0.22, 0.02),
          vec3(1.0, 0.86, 0.36),
          pow(flame, 1.6)
        );
        scorched = mix(scorched, fireColor * 1.85 * flicker, flame);
      }

      gl_FragColor = vec4(scorched, 1.0);
      return;
    }

    gl_FragColor = vec4(basePaper, 1.0);
  }
`
