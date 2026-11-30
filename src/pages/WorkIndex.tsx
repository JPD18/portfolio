import clsx from 'clsx'
import { plate, projects, techLine } from '../data/projects'
import Numeral from '../components/Numeral'
import { Link } from '../lib/Link'
import { useMediaQuery } from '../lib/useMediaQuery'
import PlanetGlyph from '../components/PlanetGlyph'

/**
 * Every published project placed along one orbit that bows across the page.
 * Each world sits on the arc; its name and summary hang off it. Reads as a
 * chart rather than a stack of rows, and still scans top to bottom.
 */
export function OrbitIndex() {
  const wide = useMediaQuery('(min-width: 768px)')
  const n = projects.length
  const row = wide ? 230 : 184
  const glyph = wide ? 136 : 68
  const x0 = wide ? 90 : 40
  const bow = wide ? 440 : 34
  const height = n * row
  const xAt = (t: number) => x0 + bow * Math.sin((Math.PI * (t + 0.5)) / n)

  const path: string[] = []
  for (let k = 0; k <= 120; k++) {
    const t = -0.6 + ((n + 0.2) * k) / 120
    path.push(`${k ? 'L' : 'M'}${xAt(t).toFixed(1)} ${((t + 0.5) * row).toFixed(1)}`)
  }

  return (
    <div className="relative" style={{ height }}>
      <svg aria-hidden className="pointer-events-none absolute left-0 top-0 overflow-visible" width={x0 + bow + 20} height={height}>
        <path
          d={path.join(' ')}
          fill="none"
          stroke="#A78BFA"
          strokeOpacity="0.5"
          strokeWidth="1.2"
          strokeDasharray="1 7"
          strokeLinecap="round"
        />
      </svg>
      <ol>
        {projects.map((p, i) => {
          const x = xAt(i)
          const size = p.planet.rings ? glyph * 1.9 : glyph
          return (
            <li key={p.slug} className="absolute inset-x-0" style={{ top: i * row, height: row }}>
              <Link to={`/work/${p.slug}`} className="group absolute inset-0">
                <PlanetGlyph
                  planet={p.planet}
                  size={size}
                  className="absolute transition-transform duration-500 ease-atlas group-hover:scale-110"
                  style={{ left: x - size / 2, top: row / 2 - size / 2 }}
                />
                <div
                  className="absolute right-0 top-1/2 -translate-y-1/2"
                  style={{ left: x + glyph / 2 + (wide ? 36 : 18) }}
                >
                  <h2
                    aria-label={`Plate ${plate(p)}: ${p.name}`}
                    className={clsx(
                      'flex items-baseline gap-3 font-serif leading-none transition-colors duration-300 group-hover:text-sun',
                      p.featured ? 'text-[42px] md:text-[72px]' : 'text-[32px] md:text-[52px]',
                    )}
                  >
                    <Numeral project={p} className={p.featured ? 'text-[26px] md:text-[40px]' : 'text-[20px] md:text-[30px]'} />
                    {p.name}
                  </h2>
                  <p className="mt-3 max-w-[48ch] text-[15px] leading-snug text-paper/80 md:text-[17px]">
                    {p.summary} <span className="text-paper-dim">{techLine(p)}</span>
                  </p>
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function WorkIndex() {
  return (
    <div
      className="overflow-x-hidden px-5 pb-24 pt-10 sm:px-8 sm:pt-14"
      style={{
        background:
          'radial-gradient(60% 40% at 85% 0%, rgba(124,58,237,0.22), transparent 70%), radial-gradient(50% 30% at 10% 100%, rgba(251,146,60,0.14), transparent 70%)',
      }}
    >
      <div className="flex items-baseline justify-end gap-8">
        <h1 className="font-serif text-[40px] italic leading-none md:text-[56px]">All work</h1>
        <Link to="/" className="smallcaps inklink text-paper-dim hover:text-paper">
          View as atlas
        </Link>
      </div>
      <div className="mt-4">
        <OrbitIndex />
      </div>
    </div>
  )
}
