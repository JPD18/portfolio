import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import clsx from 'clsx'
import { findProject, neighbours, plate, projects, techLine, type Project } from '../data/projects'
import Numeral from '../components/Numeral'
import { Link } from '../lib/Link'
import { navigate } from '../lib/router'
import { useMediaQuery } from '../lib/useMediaQuery'
import { OrbitIndex } from '../pages/WorkIndex'
import type { Layout } from './AtlasScene'

const AtlasScene = lazy(() => import('./AtlasScene'))

/** The opening camera move plays once per visit, not on every return. */
let introPlayed = false

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function Atlas({ selected: selectedSlug }: { selected: string | null }) {
  const selected = findProject(selectedSlug) ?? null
  const wide = useMediaQuery('(min-width: 768px)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const layout: Layout = wide ? 'wide' : 'narrow'
  const [webgl] = useState(hasWebGL)
  const [playIntro] = useState(() => !introPlayed && !selectedSlug)
  const [hovered, setHovered] = useState<string | null>(null)
  const labels = useRef(new Map<string, HTMLElement>())

  useEffect(() => {
    introPlayed = true
  }, [])

  const select = useCallback((slug: string | null) => {
    navigate(slug ? `/?world=${slug}` : '/', { replace: true })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected) return
      if (e.key === 'Escape') select(null)
      const { prev, next } = neighbours(selected)
      if (e.key === 'ArrowRight') select(next.slug)
      if (e.key === 'ArrowLeft') select(prev.slug)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selected, select])

  const fallback = <StaticAtlas />
  if (!webgl) return fallback

  return (
    <section
      aria-label="Atlas of work"
      className="relative h-[100svh] min-h-[560px] overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #070A1C 0%, #0B1026 45%, #151A37 100%)' }}
    >
      <div className="absolute inset-0 z-[1]">
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={null}>
            <AtlasScene
              projects={projects}
              selected={selected?.slug ?? null}
              hovered={hovered}
              layout={layout}
              reducedMotion={reducedMotion}
              playIntro={playIntro}
              onSelect={select}
              onHover={setHovered}
              labels={labels}
            />
          </Suspense>
        </SceneBoundary>
      </div>

      <ul aria-label="Worlds" className="pointer-events-none absolute inset-0 z-[2]">
        {projects.map((p) => (
          <li
            key={p.slug}
            ref={(el) => {
              if (el) labels.current.set(p.slug, el)
              else labels.current.delete(p.slug)
            }}
            className="absolute left-0 top-0"
            style={{ visibility: 'hidden' }}
          >
            <WorldLabel
              project={p}
              state={selected?.slug === p.slug ? 'selected' : selected ? 'muted' : hovered === p.slug ? 'hovered' : 'idle'}
              onSelect={() => select(p.slug)}
              onHover={(on) => setHovered(on ? p.slug : null)}
            />
          </li>
        ))}
      </ul>

      <Horizon quiet={!!selected} />
      <Preview project={selected} wide={wide} onClose={() => select(null)} onSelect={select} />
    </section>
  )
}

function WorldLabel({
  project,
  state,
  onSelect,
  onHover,
}: {
  project: Project
  state: 'idle' | 'hovered' | 'selected' | 'muted'
  onSelect: () => void
  onHover: (on: boolean) => void
}) {
  // --r (rim radius) and --dir (1 right, -1 left) are set every frame by the scene.
  const anchor = {
    left: 'calc(var(--dir, 1) * var(--r) * 0.71)',
    top: 'calc(var(--r) * -0.71 - 18px)',
    transform: 'translateX(calc((var(--dir, 1) - 1) * 9px)) scaleX(var(--dir, 1))',
  }
  return (
    <div
      className={clsx(
        'transition-opacity duration-500 ease-atlas',
        state === 'selected' && 'opacity-0',
        state === 'muted' && 'opacity-40 max-md:invisible',
      )}
    >
      <svg aria-hidden width="18" height="18" className="absolute" style={anchor}>
        <line x1="0" y1="18" x2="18" y2="0" stroke="rgba(237,230,214,0.45)" strokeWidth="1" />
      </svg>
      <button
        type="button"
        onClick={onSelect}
        onMouseEnter={() => onHover(true)}
        onMouseLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
        tabIndex={state === 'selected' ? -1 : 0}
        aria-label={`Plate ${plate(project)}: ${project.name}`}
        className="pointer-events-auto absolute flex items-baseline gap-2 whitespace-nowrap px-1 py-1"
        style={{
          left: 'calc(var(--dir, 1) * (var(--r) * 0.71 + 22px))',
          top: 'calc(var(--r) * -0.71 - 18px)',
          transform: 'translate(calc((var(--dir, 1) - 1) * 50%), -50%)',
        }}
      >
        <Numeral project={project} className={project.featured ? 'text-[19px] md:text-[24px]' : 'text-[15px] md:text-[18px]'} />
        <span
          className={clsx(
            'font-serif leading-none transition-colors',
            project.featured ? 'text-[22px] md:text-[30px]' : 'text-[17px] md:text-[21px]',
            state === 'hovered' ? 'text-paper' : 'text-paper/85',
          )}
        >
          {project.name}
        </span>
      </button>
    </div>
  )
}

/**
 * The name is set as the horizon: huge, cropped by the bottom edge, with the
 * sunset rising behind it. The worlds sit in the sky above. There is no hero
 * block and no button row; the chart itself is the way in.
 */
function Horizon({ quiet }: { quiet: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0">
      {/* Sunset: glow rising from the horizon line. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-full z-0 h-[60svh]"
        style={{
          background:
            'radial-gradient(80% 100% at 50% 100%, rgba(251,146,60,0.42) 0%, rgba(251,113,133,0.22) 28%, rgba(124,58,237,0.16) 55%, transparent 80%)',
        }}
      />
      <div className="relative z-[3] border-t border-sun/70 bg-ink-0">
        <div
          className={clsx(
            'absolute bottom-full left-5 right-5 mb-3 flex items-baseline justify-between gap-4 transition-opacity duration-500 sm:left-auto sm:right-8 sm:justify-end sm:gap-6',
            quiet && 'opacity-0',
          )}
        >
          <p className="text-[14px] leading-snug text-paper/85 sm:text-[15px]">I build AI products. Each world above is one.</p>
          <Link
            to="/work"
            tabIndex={quiet ? -1 : 0}
            className="smallcaps inklink pointer-events-auto whitespace-nowrap text-sun hover:text-paper"
          >
            All {projects.length} works →
          </Link>
        </div>
        <h1 className="overflow-hidden whitespace-nowrap px-3 pt-[0.2rem] font-serif leading-[0.92] tracking-[-0.02em] text-paper sm:px-6">
          <span className="block text-[min(19vw,140px)] sm:inline sm:translate-y-[14%] sm:text-[10.4vw]">Johnathan</span>
          <span className="block translate-y-[10%] text-[min(19vw,140px)] italic sm:ml-[0.2em] sm:inline sm:text-[10.4vw]">
            Dawber
          </span>
        </h1>
      </div>
    </div>
  )
}

function Preview({
  project,
  wide,
  onClose,
  onSelect,
}: {
  project: Project | null
  wide: boolean
  onClose: () => void
  onSelect: (slug: string) => void
}) {
  // Keep the last project rendered while the panel slides away.
  const [shown, setShown] = useState<Project | null>(project)
  if (project && project !== shown) setShown(project)
  const heading = useRef<HTMLHeadingElement>(null)
  const open = !!project

  useEffect(() => {
    if (project) heading.current?.focus({ preventScroll: true })
  }, [project])

  if (!shown) return null
  const { prev, next } = neighbours(shown)

  return (
    <aside
      aria-label={`${shown.name} preview`}
      aria-hidden={!open}
      inert={!open}
      className={clsx(
        'absolute z-20 flex flex-col bg-ink-0 transition-transform duration-700 ease-atlas',
        wide
          ? 'inset-y-0 right-0 w-[440px] border-l border-rule px-10 pb-10 pt-24'
          : 'inset-x-0 bottom-0 max-h-[58%] overflow-y-auto border-t border-rule px-5 pb-6 pt-5',
        open ? 'translate-x-0 translate-y-0' : wide ? 'translate-x-full' : 'translate-y-full',
      )}
    >
      <button type="button" onClick={onClose} className="smallcaps self-end text-paper-dim hover:text-paper">
        Close <span className="text-paper-dim/70">Esc</span>
      </button>
      <h2
        ref={heading}
        tabIndex={-1}
        aria-label={`Plate ${plate(shown)}: ${shown.name}`}
        className={clsx('mt-3 flex items-baseline gap-3 font-serif leading-[0.95] outline-none', wide ? 'text-[60px]' : 'text-[42px]')}
      >
        <Numeral project={shown} className={wide ? 'text-[34px]' : 'text-[26px]'} />
        {shown.name}
      </h2>
      <p className={clsx('text-paper/85', wide ? 'mt-6 text-[18px] leading-snug' : 'mt-3 text-[16px] leading-snug')}>
        {shown.summary} <span className="text-paper-dim">{techLine(shown, 5)}</span>
      </p>

      <div className={clsx('flex flex-wrap items-center gap-x-6 gap-y-3', wide ? 'mt-10' : 'mt-6')}>
        <Link
          to={`/work/${shown.slug}`}
          className="smallcaps bg-paper px-5 py-3 text-ink-0 transition-colors hover:bg-white"
        >
          Open the plate →
        </Link>
        {shown.links[0] && (
          <a href={shown.links[0].href} target="_blank" rel="noreferrer" className="smallcaps inklink text-paper-dim hover:text-paper">
            {shown.links[0].label} ↗
          </a>
        )}
      </div>

      <nav aria-label="Other worlds" className={clsx('flex justify-between gap-4 border-t border-rule pt-4', wide ? 'mt-auto' : 'mt-6')}>
        <button type="button" onClick={() => onSelect(prev.slug)} className="text-left text-paper-dim hover:text-paper">
          <span className="font-serif text-[18px]">
            ← <Numeral project={prev} /> {prev.name}
          </span>
        </button>
        <button type="button" onClick={() => onSelect(next.slug)} className="text-right text-paper-dim hover:text-paper">
          <span className="font-serif text-[18px]">
            <Numeral project={next} /> {next.name} →
          </span>
        </button>
      </nav>
    </aside>
  )
}

/** Used when WebGL is unavailable: the same introduction over a plain index. */
function StaticAtlas() {
  return (
    <section aria-label="Atlas of work" className="px-5 pb-16 pt-28 sm:px-8">
      <h1 className="font-serif text-[56px] leading-[0.92] sm:text-[88px]">
        Johnathan <em>Dawber</em>
      </h1>
      <p className="mt-4 text-[15px] text-paper/85">I build AI products. These are some of them.</p>
      <div className="mt-12">
        <OrbitIndex />
      </div>
    </section>
  )
}
