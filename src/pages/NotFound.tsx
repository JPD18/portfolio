import { Link } from '../lib/Link'

export default function NotFound() {
  return (
    <div className="px-5 pb-24 pt-24 sm:px-8">
      <h1 className="font-serif text-[64px] italic leading-[0.92] sm:text-h2">Nothing is mapped here.</h1>
      <p className="mt-8 flex gap-8">
        <Link to="/" className="smallcaps inklink">
          Return to the atlas
        </Link>
        <Link to="/work" className="smallcaps inklink text-paper-dim hover:text-paper">
          All work
        </Link>
      </p>
    </div>
  )
}
