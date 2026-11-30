import { Link } from '../lib/Link'

const contact = [{ label: 'GitHub', value: 'JPD18', href: 'https://github.com/JPD18' }]

export default function About() {
  return (
    <div className="max-w-[1100px] px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
      <h1 className="max-w-[18ch] font-serif text-[44px] leading-[1.02] tracking-[-0.01em] sm:text-[72px]">
        I build AI products end to end, from the agent underneath to the{' '}
        <em className="text-sun">interface on top</em>.
      </h1>

      <div className="mt-12 grid gap-16 lg:grid-cols-[1fr_18rem] lg:gap-24">
        <div className="max-w-measure space-y-6 text-body text-paper/90">
          <p>
            I’m Johnathan Dawber. I studied Computer Science at King’s College London, and I work on agent workflows,
            model integration and the interfaces people actually use.
          </p>
          <p>
            Most of my recent time has gone into{' '}
            <Link to="/work/voxaga" className="inklink">
              Voxaga
            </Link>
            , a duelling game where you write spells in plain English and the game works out what they do.
          </p>
          <p className="text-paper-dim">
            I mostly work in Python, TypeScript and React, with Django and PostgreSQL on the server and LangGraph for
            agent systems.
          </p>
        </div>

        <section id="contact" aria-labelledby="contact-heading" className="scroll-mt-8 border-t border-rule pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h2 id="contact-heading" className="smallcaps text-paper-dim">
            Contact
          </h2>
          <dl className="mt-4 space-y-4">
            {contact.map((c) => (
              <div key={c.label}>
                <dt className="text-caption text-paper-dim">{c.label}</dt>
                <dd className="mt-1 font-serif text-[24px] italic">
                  <a href={c.href} target="_blank" rel="noreferrer" className="inklink">
                    {c.value}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  )
}
