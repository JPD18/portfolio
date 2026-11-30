import clsx from 'clsx'
import { plate, type Project } from '../data/projects'

/** The plate number, set as an italic Bodoni numeral in the world's colour. */
export default function Numeral({ project, className }: { project: Project; className?: string }) {
  return (
    <span aria-hidden className={clsx('font-serif italic', className)} style={{ color: project.planet.accent }}>
      {plate(project)}.
    </span>
  )
}
