import * as THREE from 'three'
import type { EngravingPattern } from '../data/projects'

/**
 * Engraved-plate shading. Lighting is not rendered as brightness but as line
 * width: lit areas carry thick lines of ink, the terminator thins them out and
 * the night side is bare. Light ink on a dark plate, like an atlas printed in
 * reverse. Each pattern gives a world its own surface.
 */

export const PATTERN_INDEX: Record<EngravingPattern, number> = {
  hatch: 0,
  stipple: 1,
  contour: 2,
  bands: 3,
  crosshatch: 4,
  meridians: 5,
}

export const PAPER = new THREE.Color('#F6EFF0')
export const INK = new THREE.Color('#0B1026')

const noise = /* glsl */ `
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
          mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
          mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; }
    return s;
  }
  // Coverage of evenly spaced lines along scalar field v, half-width w in
  // cell units. Fades to the average tone once lines are finer than a pixel.
  float lines(float v, float w) {
    float f = fract(v);
    float d = min(f, 1.0 - f);
    float aa = max(fwidth(v), 1e-4);
    float ink = 1.0 - smoothstep(w - aa, w + aa, d);
    return mix(ink, clamp(2.0 * w, 0.0, 1.0), smoothstep(0.2, 0.5, aa));
  }
  // Lines of constant on-screen width (px), for contours that must stay fine.
  float linesPx(float v, float px) {
    float f = fract(v);
    float d = min(f, 1.0 - f) / max(fwidth(v), 1e-4);
    return 1.0 - smoothstep(px - 0.75, px + 0.75, d);
  }
`

const planetVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vObj;
  varying vec3 vView;
  void main() {
    vObj = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`

const planetFragment = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform vec3 uLight;
  uniform int uPattern;
  uniform float uFreq;
  uniform float uSeed;
  uniform float uEmphasis; // 0 idle, 1 hovered or selected
  uniform float uDim;      // 1 normal, lower when another world is selected
  varying vec3 vNormal;
  varying vec3 vObj;
  varying vec3 vView;
  ${noise}

  void main() {
    vec3 n = normalize(vNormal);
    vec3 p = normalize(vObj);
    vec3 sp = p + uSeed;
    float lambert = clamp(dot(n, normalize(uLight)), 0.0, 1.0);
    float tone = smoothstep(0.0, 0.9, lambert);
    float w = tone * 0.34;
    float lat = asin(clamp(p.y, -1.0, 1.0)) / 3.14159265;
    float ink = 0.0;

    if (uPattern == 0) {
      // Latitude hatching, slightly wavering like a hand-cut line.
      ink = lines(lat * uFreq + 0.35 * fbm(sp * 3.0), w);
    } else if (uPattern == 1) {
      // Stipple: one jittered dot per cell, dot size follows the light.
      vec3 q = p * uFreq;
      vec3 c = floor(q);
      vec3 f = fract(q);
      vec3 r = 0.25 + 0.5 * vec3(hash(c + uSeed), hash(c + uSeed + 1.7), hash(c + uSeed + 3.1));
      float d = length(f - r);
      float rad = 0.08 + tone * 0.3;
      float aa = max(fwidth(d), 1e-4);
      ink = (1.0 - smoothstep(rad - aa, rad + aa, d)) * step(0.02, tone);
    } else if (uPattern == 2) {
      // Contour lines of a height field, like a survey map.
      float h = fbm(sp * 1.7);
      ink = linesPx(h * uFreq, 0.2 + 1.4 * tone) * smoothstep(0.0, 0.12, tone);
      // Faint hatching between contours gives the land some weight.
      ink = max(ink, lines(lat * 60.0, w * 0.35) * 0.6);
    } else if (uPattern == 3) {
      // Gas-giant banding: bands of varying weight with turbulent edges.
      float v = (lat + 0.012 * sin(p.x * 5.0 + uSeed) + 0.02 * fbm(sp * 2.5)) * uFreq;
      float weight = mix(0.35, 1.0, hash(vec3(floor(v), uSeed, 0.0)));
      ink = lines(v, w * weight);
    } else if (uPattern == 4) {
      // Cross-hatch: a second family of lines appears in the brightest areas.
      float a = lines((p.x + p.y) * uFreq * 0.7, min(w, 0.22));
      float b = lines((p.x - p.y + 0.3) * uFreq * 0.7, max(w - 0.18, 0.0));
      ink = max(a, b * smoothstep(0.45, 0.65, tone));
    } else {
      // Meridians and parallels, a small globe.
      float lon = atan(p.z, p.x) / 6.2831853;
      ink = max(lines(lon * uFreq * 2.0, w * 0.6), lines(lat * uFreq, w * 0.6));
    }

    vec3 lineColor = mix(uPaper, uAccent, 0.72 + 0.2 * uEmphasis);
    vec3 col = mix(uInk, lineColor, ink * uDim);

    // Hairline rim at the silhouette.
    float ndv = dot(n, normalize(vView));
    float aa = max(fwidth(ndv), 1e-4);
    float rim = 1.0 - smoothstep(aa * 0.6, aa * 2.2, ndv);
    col = mix(col, uPaper, rim * (0.55 + 0.45 * uEmphasis) * uDim);

    gl_FragColor = vec4(col, 1.0);
  }
`

export function createPlanetMaterial(opts: {
  pattern: EngravingPattern
  accent: string
  frequency: number
  seed: number
}) {
  return new THREE.ShaderMaterial({
    vertexShader: planetVertex,
    fragmentShader: planetFragment,
    uniforms: {
      uPaper: { value: PAPER.clone() },
      uInk: { value: INK.clone() },
      uAccent: { value: new THREE.Color(opts.accent) },
      uLight: { value: new THREE.Vector3(-0.78, 0.42, 0.46) },
      uPattern: { value: PATTERN_INDEX[opts.pattern] },
      uFreq: { value: opts.frequency },
      uSeed: { value: opts.seed },
      uEmphasis: { value: 0 },
      uDim: { value: 1 },
    },
  })
}

const ringVertex = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const ringFragment = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uAccent;
  uniform float uInner;
  uniform float uOuter;
  uniform float uSeed;
  uniform float uDim;
  uniform float uEmphasis;
  varying vec2 vPos;
  ${noise}
  void main() {
    float r = length(vPos);
    float t = (r - uInner) / (uOuter - uInner);
    float v = t * 30.0;
    float gap = step(0.18, hash(vec3(floor(v), uSeed, 1.0)));
    float ink = lines(v, 0.12 + 0.1 * hash(vec3(floor(v), uSeed, 2.0))) * gap;
    // Edges of the ring system are always drawn.
    float aa = max(fwidth(t), 1e-4);
    ink = max(ink, 1.0 - smoothstep(0.0, aa * 1.5, abs(t - 0.0)));
    ink = max(ink, 1.0 - smoothstep(0.0, aa * 1.5, abs(t - 1.0)));
    vec3 col = mix(uPaper, uAccent, 0.75 + 0.2 * uEmphasis);
    gl_FragColor = vec4(col, ink * 0.6 * uDim);
  }
`

export function createRingMaterial(opts: { accent: string; inner: number; outer: number; seed: number }) {
  return new THREE.ShaderMaterial({
    vertexShader: ringVertex,
    fragmentShader: ringFragment,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uPaper: { value: PAPER.clone() },
      uAccent: { value: new THREE.Color(opts.accent) },
      uInner: { value: opts.inner },
      uOuter: { value: opts.outer },
      uSeed: { value: opts.seed },
      uDim: { value: 1 },
      uEmphasis: { value: 0 },
    },
  })
}

const starVertex = /* glsl */ `
  attribute float aSize;
  attribute float aBright;
  varying float vBright;
  uniform float uPixelRatio;
  void main() {
    vBright = aBright;
    gl_PointSize = aSize * uPixelRatio;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const starFragment = /* glsl */ `
  uniform vec3 uPaper;
  varying float vBright;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.42, 0.5, d);
    gl_FragColor = vec4(uPaper, a * vBright);
  }
`

export function createStarMaterial(pixelRatio: number) {
  return new THREE.ShaderMaterial({
    vertexShader: starVertex,
    fragmentShader: starFragment,
    transparent: true,
    depthWrite: false,
    uniforms: { uPaper: { value: PAPER.clone() }, uPixelRatio: { value: pixelRatio } },
  })
}
