import { useEffect } from 'react'
import { useLocation } from './lib/router'
import { findProject } from './data/projects'
import Masthead from './components/Masthead'
import Atlas from './atlas/Atlas'
import WorkIndex from './pages/WorkIndex'
import ProjectPage from './pages/ProjectPage'
import About from './pages/About'
import NotFound from './pages/NotFound'

export default function App() {
  const { path, params } = useLocation()

  let page: React.ReactNode
  let title = 'Johnathan Dawber — An atlas of work'
  const workMatch = path.match(/^\/work\/([^/]+)$/)

  if (path === '/') {
    page = <Atlas selected={params.get('world')} />
  } else if (path === '/work') {
    page = <WorkIndex />
    title = 'All work — Johnathan Dawber'
  } else if (workMatch && findProject(workMatch[1])) {
    const project = findProject(workMatch[1])!
    page = <ProjectPage project={project} />
    title = `${project.name} — Johnathan Dawber`
  } else if (path === '/about') {
    page = <About />
    title = 'About — Johnathan Dawber'
  } else {
    page = <NotFound />
    title = 'Not found — Johnathan Dawber'
  }

  useEffect(() => {
    document.title = title
  }, [title])

  return (
    <>
      <a
        href="#main"
        className="smallcaps fixed left-4 top-4 z-50 -translate-y-20 bg-paper px-3 py-2 text-ink-0 focus:translate-y-0"
      >
        Skip to content
      </a>
      <Masthead path={path} />
      <main id="main">{page}</main>
    </>
  )
}
