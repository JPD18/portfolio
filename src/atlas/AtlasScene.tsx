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
  horizon: MutableRefObject<HTMLDivElement | null>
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

type Rect = { left: number; right: number; top: number; bottom: number }

const LABEL_GAP = 10
const FRAME_INSET = 12
const LABEL_OFFSETS = [LABEL_GAP, 24, 42, 64, 90]
const LABEL_SLIDES = [0, 0.5, -0.5, 1, -1]
const LABEL_DIRECTIONS = [[1, -1], [-1, -1], [1, 0], [-1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]
const RING_RADIUS = 2.25
const RING_TILT = Math.PI / 2 - 0.28
const RING_STEPS = 32

function overlaps(a: Rect, b: Rect) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}

function LabelProjector({ projects, labels, layout, selected, horizon }: SceneProps) {
  const { camera, size } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    // CameraRig updates the camera before this callback, so refresh its view matrix before projecting.
    camera.updateMatrixWorld()
    const horizonHeight = horizon.current?.offsetHeight ?? 0
    const frameBottom = selected ? size.height : size.height - horizonHeight - FRAME_INSET
    const horizonContent = selected ? null : horizon.current?.firstElementChild
    const caption = horizonContent?.getBoundingClientRect()
    const horizonBox = caption ? horizon.current?.getBoundingClientRect() : null
    const focalLength = size.height / (2 * TAN)
    const worlds = projects.map(({ planet }) => {
      const [x, y, z] = planet.position[layout]
      const distance = camera.position.z - z
      if (distance <= 0) return null

      const radius = planet.radius * SCALE[layout]
      const sx = size.width / 2 + (x - camera.position.x) * focalLength / distance
      const sy = size.height / 2 - (y - camera.position.y) * focalLength / distance
      // Account for the near surface and the perspective of off-axis spheres.
      const nearDistance = Math.max(distance - radius, 0.1)
      const rx = (focalLength + Math.abs(sx - size.width / 2)) * radius / nearDistance
      const ry = (focalLength + Math.abs(sy - size.height / 2)) * radius / nearDistance
      const bounds = { left: sx - rx, right: sx + rx, top: sy - ry, bottom: sy + ry }

      if (planet.rings) {
        const ringRadius = radius * RING_RADIUS
        const cos = Math.cos(planet.tilt)
        const sin = Math.sin(planet.tilt)
        for (let i = 0; i < RING_STEPS; i++) {
          const angle = i * 2 * Math.PI / RING_STEPS
          const ringX = ringRadius * Math.cos(angle)
          const ringY = ringRadius * Math.sin(angle)
          const worldY = ringY * Math.cos(RING_TILT)
          v.set(x + ringX * cos - worldY * sin, y + ringX * sin + worldY * cos, z + ringY * Math.sin(RING_TILT))
          v.project(camera)
          const px = (v.x * 0.5 + 0.5) * size.width
          const py = (-v.y * 0.5 + 0.5) * size.height
          bounds.left = Math.min(bounds.left, px)
          bounds.right = Math.max(bounds.right, px)
          bounds.top = Math.min(bounds.top, py)
          bounds.bottom = Math.max(bounds.bottom, py)
        }
      }
      return { sx, sy, bounds }
    })

    const occupied = worlds.flatMap((world) => world ? [world.bounds] : [])
    if (caption && horizonBox) {
      occupied.push({
        left: caption.left - horizonBox.left,
        right: caption.right - horizonBox.left,
        top: size.height - horizonHeight + caption.top - horizonBox.top,
        bottom: size.height - horizonHeight + caption.bottom - horizonBox.top,
      })
    }

    for (const [i, project] of projects.entries()) {
      const el = labels.current.get(project.slug)
      const button = el?.querySelector('button')
      if (!el || !button) continue
      const world = worlds[i]
      if (!world || selected === project.slug || (selected && layout === 'narrow')) {
        el.style.visibility = 'hidden'
        continue
      }

      const { sx, sy, bounds } = world
      if (bounds.right < 0 || bounds.left > size.width || bounds.bottom < 0 || bounds.top > frameBottom) {
        el.style.visibility = 'hidden'
        continue
      }
      const width = button.offsetWidth
      const height = button.offsetHeight
      const pad = LABEL_GAP / 2
      let placement: Rect | undefined

      const fits = ({ left, top, right, bottom }: Rect) =>
        left >= FRAME_INSET && top >= FRAME_INSET &&
        right <= size.width - FRAME_INSET && bottom <= frameBottom &&
        !occupied.some((other) => overlaps(
          { left: left - pad, top: top - pad, right: right + pad, bottom: bottom + pad },
          other,
        ))

      // Try nearby directions first, sliding along an edge when adjacent planets block the centre.
      search: for (const gap of LABEL_OFFSETS) {
        for (const [dx, dy] of LABEL_DIRECTIONS) {
          const x = dx > 0 ? bounds.right + gap : dx < 0 ? bounds.left - gap - width : sx - width / 2
          const y = dy > 0 ? bounds.bottom + gap : dy < 0 ? bounds.top - gap - height : sy - height / 2
          for (const slide of LABEL_SLIDES) {
            const left = THREE.MathUtils.clamp(x + (dx === 0 ? slide * width : 0), FRAME_INSET, size.width - FRAME_INSET - width)
            const top = THREE.MathUtils.clamp(y + (dy === 0 ? slide * height : 0), FRAME_INSET, frameBottom - height)
            const candidate = { left, top, right: left + width, bottom: top + height }
            if (!fits(candidate)) continue
            placement = candidate
            break search
          }
        }
      }

      if (!placement) {
        // A nearby pocket can sit between the preferred directions on a crowded chart.
        const searchRadius = 145
        const firstRow = Math.max(FRAME_INSET, sy - searchRadius - height)
        const lastRow = Math.min(frameBottom - height, sy + searchRadius)
        const firstColumn = Math.max(FRAME_INSET, sx - searchRadius - width)
        const lastColumn = Math.min(size.width - FRAME_INSET - width, sx + searchRadius)
        let nearest = searchRadius
        for (let top = firstRow; top <= lastRow; top += 12) {
          for (let left = firstColumn; left <= lastColumn; left += 12) {
            const candidate = { left, top, right: left + width, bottom: top + height }
            const dx = THREE.MathUtils.clamp(sx, candidate.left, candidate.right) - sx
            const dy = THREE.MathUtils.clamp(sy, candidate.top, candidate.bottom) - sy
            const distance = Math.hypot(dx, dy)
            if (distance >= nearest || !fits(candidate)) continue
            nearest = distance
            placement = candidate
          }
        }
      }

      if (!placement) {
        el.style.visibility = 'hidden'
        continue
      }
      occupied.push(placement)
      const { left, top, right, bottom } = placement
      const endX = THREE.MathUtils.clamp(sx, left, right)
      const endY = THREE.MathUtils.clamp(sy, top, bottom)
      const dx = endX - sx
      const dy = endY - sy
      const distance = Math.hypot(dx, dy)
      const rim = Math.min(
        dx > 0 ? (bounds.right - sx) / dx : dx < 0 ? (bounds.left - sx) / dx : Infinity,
        dy > 0 ? (bounds.bottom - sy) / dy : dy < 0 ? (bounds.top - sy) / dy : Infinity,
      )
      el.style.transform = `translate3d(${left}px, ${top}px, 0)`
      el.style.setProperty('--leader-x', `${sx + dx * rim - left}px`)
      el.style.setProperty('--leader-y', `${sy + dy * rim - top}px`)
      el.style.setProperty('--leader-length', `${Math.max(0, distance * (1 - rim) - 3)}px`)
      el.style.setProperty('--leader-angle', `${Math.atan2(dy, dx)}rad`)
      el.style.visibility = 'visible'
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
        ? createRingMaterial({ accent: planet.accent, inner: planet.radius * 1.35, outer: planet.radius * RING_RADIUS, seed: planet.seed })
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
        <mesh material={ring} rotation={[RING_TILT, 0, 0]}>
          <ringGeometry args={[planet.radius * 1.35, planet.radius * RING_RADIUS, 160, 1]} />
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
