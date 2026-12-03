const contact = [
  { label: 'GitHub', value: 'JPD18', href: 'https://github.com/JPD18' },
  { label: 'LinkedIn', value: 'Johnathan Dawber', href: 'https://www.linkedin.com/in/johnathan-dawber' },
]

export default function About() {
  return (
    <div className="max-w-[1100px] px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
      <h1 className="max-w-[30ch] font-sans text-3xl font-medium leading-tight sm:text-5xl">
        I’m passionate about data, user experience and building systems that improve how people work and create.
      </h1>

      <div className="mt-12 grid gap-16 lg:grid-cols-[1fr_18rem] lg:gap-24">
        <div className="max-w-measure space-y-6 text-body text-paper/90">
          <p>
            I’m Johnathan Dawber, an Agentic Engineer and a Computer Science graduate from King’s
            College London. I’ve worked across financial software, travel, games, higher education and
            blockchain.
          </p>
          <p>
            That range has shaped how I build. I start with what people need to do and what data they can
            rely on, then design the system around both. My work spans agent orchestration, evaluation,
            user interfaces and the tools that keep products reliable in production.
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
