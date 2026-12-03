import { lazy, Suspense, useState } from 'react'
import { neighbours, type Media, type Project } from '../data/projects'
import { Link } from '../lib/Link'
import { useMediaQuery } from '../lib/useMediaQuery'
import PlanetGlyph from '../components/PlanetGlyph'
import Numeral from '../components/Numeral'

const PlanetView = lazy(() => import('../atlas/PlanetView'))
const webgl = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()

function Figure({ media }: { media: Media }) {
  const [playing, setPlaying] = useState(false)
  return (
    <figure>
      <div className="relative aspect-video w-full overflow-hidden border border-rule bg-ink-1">
        {media.kind === 'image' ? (
          <img src={media.src} alt={media.alt} className="h-full w-full object-contain" />
        ) : playing ? (
          <video src={media.src} controls autoPlay playsInline className="h-full w-full object-contain" />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Play: ${media.alt}`}
          >
            {media.poster ? (
              <img src={media.poster} alt="" className="h-full w-full object-cover opacity-80" />
            ) : (
              // First frame only; the file itself loads on play.
              <video src={`${media.src}#t=0.5`} preload="metadata" muted playsInline className="h-full w-full object-cover opacity-80" />
            )}
            <span className="smallcaps absolute bottom-0 left-0 bg-paper px-5 py-3 text-ink-0 transition-colors group-hover:bg-white">
              ▶ Play
            </span>
          </button>
        )}
      </div>
      {media.caption && <figcaption className="mt-3 font-serif text-[17px] italic text-paper-dim">{media.caption}</figcaption>}
    </figure>
  )
}

function Section({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null
  return (
    <section className="mt-14">
      <h2 className="smallcaps text-paper-dim">{title}</h2>
      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item} className="border-l border-rule pl-5 text-body">
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function ProjectPage({ project }: { project: Project }) {
  const { prev, next } = neighbours(project)
  const accent = project.planet.accent
  const wide = useMediaQuery('(min-width: 768px)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return (
    <article className="pb-24">
      {/* The world itself is the header: drawn large and cropped by the edge,
          with the name set across its foot. */}
      <header className="relative h-[62svh] min-h-[420px] overflow-hidden md:h-[72svh]">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `radial-gradient(55% 80% at 78% 45%, ${accent}30, rgba(124,58,237,0.12) 45%, transparent 75%)`,
          }}
        />
        <div
          aria-hidden
          className="absolute -right-[30%] top-1/2 aspect-square h-[110%] -translate-y-1/2 md:-right-[8%] md:h-[130%]"
        >
          {webgl ? (
            <Suspense fallback={null}>
              <PlanetView planet={project.planet} still={reducedMotion} />
            </Suspense>
          ) : (
            <PlanetGlyph planet={project.planet} size={wide ? 760 : 420} className="h-full w-full" />
          )}
        </div>
        <Link
          to={`/?world=${project.slug}`}
          className="smallcaps inklink absolute left-5 top-6 text-paper-dim hover:text-paper sm:left-8"
        >
          ← Atlas
        </Link>
        <h1 className="absolute bottom-6 left-5 right-5 font-serif text-[56px] leading-[0.88] tracking-[-0.015em] sm:bottom-10 sm:left-8 sm:text-[104px] lg:text-[148px]">
          <Numeral project={project} className="mr-[0.2em] text-[0.5em]" />
          {project.name}
        </h1>
      </header>

      {project.media && (
        <div className="mt-12 px-5 sm:px-8">
          <Figure media={project.media} />
        </div>
      )}

      <div className="mt-16 grid max-w-[1100px] gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_16rem] lg:gap-20">
        <div className="max-w-measure">
          <p className="mb-8 font-serif text-[26px] leading-[1.25] text-paper md:text-[32px]">{project.summary}</p>
          {project.description.map((para) => (
            <p key={para} className="mb-6 text-body text-paper/90">
              {para}
            </p>
          ))}
          <Section title="Decisions" items={project.decisions} />
          <Section title="Outcomes" items={project.outcomes} />
        </div>

        <dl className="space-y-8 border-t border-rule pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          {project.role && (
            <div>
              <dt className="smallcaps text-paper-dim">Role</dt>
              <dd className="mt-2">{project.role}</dd>
            </div>
          )}
          <div>
            <dt className="smallcaps text-paper-dim">Built with</dt>
            <dd className="mt-2 leading-relaxed">{project.tech.join(', ')}</dd>
          </div>
          {project.links.length > 0 && (
            <div>
              <dt className="smallcaps text-paper-dim">Links</dt>
              {project.links.map((l) => (
                <dd key={l.href} className="mt-2">
                  <a href={l.href} target="_blank" rel="noreferrer" className="inklink">
                    {l.label} ↗
                  </a>
                </dd>
              ))}
            </div>
          )}
        </dl>
      </div>

      <nav aria-label="Other plates" className="mt-24 grid grid-cols-2 border-y border-rule">
        <Link to={`/work/${prev.slug}`} className="group border-r border-rule px-5 py-8 transition-colors hover:bg-ink-1 sm:px-8">
          <span className="block font-serif text-[26px] leading-none sm:text-h3">
            <span className="text-paper-dim">←</span> <Numeral project={prev} className="text-[0.7em]" /> {prev.name}
          </span>
        </Link>
        <Link to={`/work/${next.slug}`} className="group px-5 py-8 text-right transition-colors hover:bg-ink-1 sm:px-8">
          <span className="block font-serif text-[26px] leading-none sm:text-h3">
            <Numeral project={next} className="text-[0.7em]" /> {next.name} <span className="text-paper-dim">→</span>
          </span>
        </Link>
      </nav>
    </article>
  )
}
