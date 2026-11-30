import { useSyncExternalStore } from 'react'

/** '/portfolio' in production, '' if the app is ever served from the root. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const CHANGE = 'atlas:navigate'

function subscribe(cb: () => void) {
  window.addEventListener('popstate', cb)
  window.addEventListener(CHANGE, cb)
  return () => {
    window.removeEventListener('popstate', cb)
    window.removeEventListener(CHANGE, cb)
  }
}

function snapshot() {
  return window.location.pathname + window.location.search
}

/** Current location relative to the base path, e.g. '/work/voxaga'. */
export function useLocation(): { path: string; params: URLSearchParams } {
  const href = useSyncExternalStore(subscribe, snapshot)
  const url = new URL(href, window.location.origin)
  let path = url.pathname.startsWith(BASE) ? url.pathname.slice(BASE.length) : url.pathname
  path = '/' + path.replace(/^\/+|\/+$/g, '')
  return { path, params: url.searchParams }
}

export function href(to: string): string {
  return BASE + (to.startsWith('/') ? to : '/' + to)
}

export function navigate(to: string, { replace = false } = {}) {
  const url = href(to)
  if (url === snapshot()) return
  if (replace) window.history.replaceState(null, '', url)
  else window.history.pushState(null, '', url)
  window.dispatchEvent(new Event(CHANGE))
  const hash = to.split('#')[1]
  if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView())
  else if (!replace) window.scrollTo(0, 0)
}
