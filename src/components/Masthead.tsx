import clsx from 'clsx'
import { Link } from '../lib/Link'

const items = [
  { to: '/work', label: 'All work' },
  { to: '/about', label: 'About' },
  { to: '/about#contact', label: 'Contact' },
]

export default function Masthead({ path }: { path: string }) {
  const onAtlas = path === '/'
  return (
    <header
      className={clsx(
        'z-30 flex items-baseline justify-between gap-6 px-5 py-5 sm:px-8',
        onAtlas ? 'pointer-events-none fixed inset-x-0 top-0' : 'relative border-b border-rule',
      )}
    >
      {onAtlas ? (
        <span />
      ) : (
        <Link to="/" className="pointer-events-auto whitespace-nowrap font-serif text-[19px] italic leading-none text-paper sm:text-[22px]">
          Johnathan Dawber
        </Link>
      )}
      <nav aria-label="Primary" className="pointer-events-auto">
        <ul className="flex gap-4 whitespace-nowrap sm:gap-8">
          {items.map((item) => {
            const current = item.to === path
            return (
              <li key={item.to} className={item.to.includes('#') ? 'hidden sm:block' : undefined}>
                <Link
                  to={item.to}
                  aria-current={current ? 'page' : undefined}
                  className={clsx(
                    'smallcaps transition-colors',
                    current ? 'inklink text-paper' : 'text-paper-dim hover:text-paper',
                  )}
                >
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
