import { useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import type { Project } from '../data/projects'
import { createPlanetMaterial, createRingMaterial, createStarMaterial, PAPER } from './engraving'

export type Layout = 'wide' | 'narrow'

export type SceneProps = {
  projects: Project[]
  selected: string | null
  hovered: string | null
  layout: Layout
  reducedMotion: boolean
  playIntro: boolean
  onSelect: (slug: string | null) => void
  onHover: (slug: string | null) => void
  /** HTML labels, positioned over their planets every frame. */
  labels: MutableRefObject<Map<string, HTMLElement>>
}

const FOV = 35
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
/** Half extents of the composition that must stay in view at rest. */
const EXTENT: Record<Layout, [number, number]> = { wide: [7.8, 4.6], narrow: [3.0, 6.4] }
/** Shift at rest so the intro text has room (wide: bottom-left; narrow: bottom). */
const REST_SHIFT: Record<Layout, [number, number]> = { wide: [0.4, -1.2], narrow: [0, -0.1] }
/** Worlds are drawn smaller on narrow screens so the composition fits above the intro. */
const SCALE: Record<Layout, number> = { wide: 1, narrow: 0.62 }

function restPosition(layout: Layout, aspect: number, out: THREE.Vector3) {
  const [w, h] = EXTENT[layout]
  const dist = Math.max(h, w / aspect) / TAN
  const [sx, sy] = REST_SHIFT[layout]
  return out.set(sx, sy, dist)
}

function focusPosition(project: Project, layout: Layout, aspect: number, out: THREE.Vector3) {
  const [x, y, z] = project.planet.position[layout]
  const r = project.planet.radius * SCALE[layout]
  const outer = project.planet.rings ? r * 2.25 : r
  if (layout === 'wide') {
    // The preview panel covers roughly the right 30%; centre the world in what is left.
    const dist = Math.max((r * 2.3) / TAN, (outer * 1.25) / (0.7 * TAN * aspect))
    const halfW = dist * TAN * aspect
    return out.set(x + halfW * 0.3, y, z + dist)
  }
  // The preview sheet covers the bottom half; centre the world in the top half.
  const dist = Math.max(r / (0.36 * TAN), outer / (0.88 * TAN * aspect))
  const halfH = dist * TAN
  return out.set(x, y - halfH * 0.5, z + dist)
}

function CameraRig(props: SceneProps) {
  const { camera, size } = useThree()
  const target = useMemo(() => new THREE.Vector3(), [])
  const started = useRef(false)

  useFrame((_, dt) => {
    const aspect = size.width / size.height
    const project = props.projects.find((p) => p.slug === props.selected)
    if (project) focusPosition(project, props.layout, aspect, target)
    else restPosition(props.layout, aspect, target)

    if (!started.current) {
      started.current = true
      camera.position.copy(target)
      if (props.playIntro && !props.reducedMotion) camera.position.z = target.z * 2.4
    }
    if (props.reducedMotion) camera.position.copy(target)
    else camera.position.lerp(target, 1 - Math.exp(-dt * 3.2))
  })
  return null
}

function LabelProjector({ projects, labels, layout }: SceneProps) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    for (const p of projects) {
      const el = labels.current.get(p.slug)
      if (!el) continue
      const [x, y, z] = p.planet.position[layout]
      v.set(x, y, z).project(camera)
      const sx = (v.x * 0.5 + 0.5) * size.width
      const sy = (-v.y * 0.5 + 0.5) * size.height
      const dist = camera.position.z - z
      // Ringed worlds are labelled outside their rings.
      const extent = p.planet.radius * SCALE[layout] * (p.planet.rings ? 1.35 : 1)
      const rpx = (extent * size.height) / (2 * dist * TAN)
      // Labels near the right edge sit to the left of their world.
      const dir = sx > size.width * (layout === 'wide' ? 0.78 : 0.5) ? -1 : 1
      const visible = v.z < 1 && sx > -200 && sx < size.width + 200 && sy > -200 && sy < size.height + 200
      el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`
      el.style.setProperty('--r', `${rpx.toFixed(1)}px`)
      el.style.setProperty('--dir', String(dir))
      el.style.visibility = visible ? 'visible' : 'hidden'
    }
  })
  return null
}

function World({ project, props }: { project: Project; props: SceneProps }) {
  const { planet } = project
  const spin = useRef<THREE.Group>(null)
  const material = useMemo(() => createPlanetMaterial(planet), [planet])
  const ring = useMemo(
    () =>
      planet.rings
        ? createRingMaterial({ accent: planet.accent, inner: planet.radius * 1.35, outer: planet.radius * 2.25, seed: planet.seed })
        : null,
    [planet],
  )
  useEffect(() => () => { material.dispose(); ring?.dispose() }, [material, ring])

  useFrame((_, dt) => {
    const active = props.selected === project.slug || props.hovered === project.slug
    const dimmed = props.selected !== null && props.selected !== project.slug
    const k = props.reducedMotion ? 1 : 1 - Math.exp(-dt * 6)
    const u = material.uniforms
    u.uEmphasis.value += ((active ? 1 : 0) - u.uEmphasis.value) * k
    u.uDim.value += ((dimmed ? 0.4 : 1) - u.uDim.value) * k
    if (ring) {
      ring.uniforms.uEmphasis.value = u.uEmphasis.value
      ring.uniforms.uDim.value = u.uDim.value
    }
    if (spin.current && !props.reducedMotion) spin.current.rotation.y += dt * 0.04
  })

  const select = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    props.onSelect(project.slug)
  }
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    props.onHover(project.slug)
    document.body.style.cursor = 'pointer'
  }
  const out = () => {
    props.onHover(null)
    document.body.style.cursor = ''
  }

  return (
    <group position={planet.position[props.layout]} rotation={[0, 0, planet.tilt]} scale={SCALE[props.layout]}>
      <group ref={spin} rotation={[0, planet.seed, 0]}>
        <mesh material={material} scale={planet.radius} onClick={select} onPointerOver={over} onPointerOut={out}>
          <sphereGeometry args={[1, 96, 64]} />
        </mesh>
      </group>
      {ring && (
        <mesh material={ring} rotation={[Math.PI / 2 - 0.28, 0, 0]}>
          <ringGeometry args={[planet.radius * 1.35, planet.radius * 2.25, 160, 1]} />
        </mesh>
      )}
    </group>
  )
}

function Stars() {
  const { gl } = useThree()
  const geometry = useMemo(() => {
    const count = 1600
    const pos = new Float32Array(count * 3)
    const size = new Float32Array(count)
    const bright = new Float32Array(count)
    let seed = 42
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1
      const t = rand() * Math.PI * 2
      const s = Math.sqrt(1 - u * u)
      const r = 70 + rand() * 30
      pos[i * 3] = s * Math.cos(t) * r
      pos[i * 3 + 1] = u * r
      pos[i * 3 + 2] = -Math.abs(s * Math.sin(t) * r) - 10
      // Most stars are faint; a few bright ones read as named stars.
      const m = Math.pow(rand(), 6)
      size[i] = 1.2 + m * 3.6
      bright[i] = 0.22 + m * 0.7
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    g.setAttribute('aBright', new THREE.BufferAttribute(bright, 1))
    return g
  }, [])
  const material = useMemo(() => createStarMaterial(gl.getPixelRatio()), [gl])
  return <points geometry={geometry} material={material} />
}

/** Faint celestial graticule, 15° apart, like the grid of a star chart. */
function Graticule() {
  const geometry = useMemo(() => {
    const pts: number[] = []
    const R = 110
    const step = Math.PI / 12
    const seg = 96
    const push = (a: number, b: number) => {
      pts.push(R * Math.cos(b) * Math.cos(a), R * Math.sin(b), R * Math.cos(b) * Math.sin(a))
    }
    for (let lon = 0; lon < Math.PI * 2; lon += step) {
      for (let i = 0; i < seg; i++) {
        push(lon, -Math.PI / 2 + (Math.PI * i) / seg)
        push(lon, -Math.PI / 2 + (Math.PI * (i + 1)) / seg)
      }
    }
    for (let lat = -Math.PI / 2 + step; lat < Math.PI / 2; lat += step) {
      for (let i = 0; i < seg; i++) {
        push((Math.PI * 2 * i) / seg, lat)
        push((Math.PI * 2 * (i + 1)) / seg, lat)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [])
  const material = useMemo(
    () => new THREE.LineBasicMaterial({ color: PAPER, transparent: true, opacity: 0.07, depthWrite: false }),
    [],
  )
  return <lineSegments geometry={geometry} material={material} rotation={[0.38, 0.2, 0.14]} />
}

export default function AtlasScene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: FOV, near: 0.1, far: 400, position: [0, 0, 30] }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => props.onSelect(null)}
      aria-hidden
    >
      <Graticule />
      <Stars />
      {props.projects.map((p) => (
        <World key={p.slug} project={p} props={props} />
      ))}
      <CameraRig {...props} />
      <LabelProjector {...props} />
    </Canvas>
  )
}
