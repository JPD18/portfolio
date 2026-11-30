import { useId, type CSSProperties, type ReactNode } from 'react'
import type { Planet } from '../data/projects'

/**
 * A flat engraving of a world for HTML pages, matching the atlas shader:
 * the same pattern and accent, lit from the upper left, with a hairline rim.
 */

const PAPER = '#F6EFF0'
const INK = '#0B1026'

function rand(seed: number) {
  let s = Math.floor(seed * 1000) % 2147483647 || 1
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

function surface(planet: Planet, color: string): ReactNode {
  const r = rand(planet.seed)
  const lines: ReactNode[] = []
  switch (planet.pattern) {
    case 'hatch':
      for (let y = 6; y < 100; y += 4.2)
        lines.push(<path key={y} d={`M0 ${y} Q50 ${y + (r() - 0.5) * 3} 100 ${y}`} stroke={color} strokeWidth="1.5" fill="none" />)
      break
    case 'bands':
      for (let y = 4; y < 100; y += 3.6)
        lines.push(
          <path key={y} d={`M0 ${y} C30 ${y - 1.5} 70 ${y + 1.5} 100 ${y}`} stroke={color} strokeWidth={0.6 + r() * 1.8} fill="none" />,
        )
      break
    case 'stipple':
      for (let i = 0; i < 420; i++) {
        const x = r() * 100
        const y = r() * 100
        lines.push(<circle key={i} cx={x} cy={y} r={0.5 + r() * 0.9} fill={color} />)
      }
      break
    case 'crosshatch':
      for (let d = -100; d < 200; d += 5) {
        lines.push(<line key={`a${d}`} x1={d} y1="0" x2={d + 100} y2="100" stroke={color} strokeWidth="1.1" />)
        lines.push(<line key={`b${d}`} x1={d} y1="100" x2={d + 100} y2="0" stroke={color} strokeWidth="0.7" opacity="0.7" />)
      }
      break
    case 'meridians':
      for (let rx = 6; rx < 50; rx += 7)
        lines.push(<ellipse key={`m${rx}`} cx="50" cy="50" rx={rx} ry="46" stroke={color} strokeWidth="1.1" fill="none" />)
      for (let y = 12; y < 100; y += 9.5)
        lines.push(<line key={`p${y}`} x1="0" y1={y} x2="100" y2={y} stroke={color} strokeWidth="1.1" />)
      break
    case 'contour': {
      // Nested irregular rings around a few peaks, like a survey map.
      for (let peak = 0; peak < 4; peak++) {
        const cx = 20 + r() * 60
        const cy = 20 + r() * 60
        const phase = r() * 6
        for (let k = 1; k <= 5; k++) {
          const pts: string[] = []
          for (let a = 0; a <= 32; a++) {
            const t = (a / 32) * Math.PI * 2
            const rad = k * 4.5 * (1 + 0.22 * Math.sin(t * 3 + phase) + 0.12 * Math.sin(t * 5 - phase))
            pts.push(`${(cx + Math.cos(t) * rad).toFixed(1)},${(cy + Math.sin(t) * rad).toFixed(1)}`)
          }
          lines.push(<polygon key={`${peak}-${k}`} points={pts.join(' ')} stroke={color} strokeWidth="1" fill="none" />)
        }
      }
      break
    }
  }
  return lines
}

export default function PlanetGlyph({
  planet,
  size,
  className,
  style,
}: {
  planet: Planet
  size: number
  className?: string
  style?: CSSProperties
}) {
  const id = useId().replace(/:/g, '')
  const color = planet.accent
  const pad = planet.rings ? 44 : 4
  const view = `${-pad} ${-pad} ${100 + pad * 2} ${100 + pad * 2}`
  const tilt = (-planet.tilt * 180) / Math.PI - 16
  const ring = (front: boolean) =>
    planet.rings && (
      <g transform={`rotate(${tilt} 50 50)`} clipPath={front ? `url(#${id}-front)` : undefined}>
        {[62, 67, 71, 76, 80, 86, 90].map((rx) => (
          <ellipse key={rx} cx="50" cy="50" rx={rx} ry={rx * 0.22} stroke={color} strokeWidth="0.9" fill="none" opacity="0.85" />
        ))}
      </g>
    )

  return (
    <svg viewBox={view} width={size} height={size} className={className} style={style} aria-hidden>
      <defs>
        <clipPath id={`${id}-disc`}>
          <circle cx="50" cy="50" r="46" />
        </clipPath>
        {/* Front half of the rings, drawn over the disc. */}
        <clipPath id={`${id}-front`}>
          <rect x="-60" y="50" width="220" height="80" />
        </clipPath>
        <radialGradient id={`${id}-light`} cx="0.28" cy="0.3" r="0.78">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.9" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <circle cx="50" cy="50" r="46" fill={`url(#${id}-light)`} />
        </mask>
      </defs>
      {ring(false)}
      <circle cx="50" cy="50" r="46" fill={INK} />
      <g clipPath={`url(#${id}-disc)`} mask={`url(#${id}-mask)`}>
        {surface(planet, color)}
      </g>
      <circle cx="50" cy="50" r="46" fill="none" stroke={PAPER} strokeOpacity="0.55" strokeWidth="0.8" />
      {ring(true)}
    </svg>
  )
}
