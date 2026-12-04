import { researchInterests, activeExperiments, publications, technicalDocumentation } from '@/lib/data'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { ExternalLink, FlaskConical, BookOpen, FileText, Lightbulb } from 'lucide-react'

export function Research() {
  return (
    <section id="research" className="py-section scroll-mt-20 bg-surface/40 border-y border-border" aria-labelledby="research-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="research-heading"
          number="// 04"
          title="Research"
          subtitle="Research interests, active experiments, publications, technical documentation, and ongoing research projects."
        />

        {/* Research interests */}
        <Reveal>
          <div className="mb-12">
            <h3 className="flex items-center gap-2 font-sans text-xl font-semibold text-text-primary mb-5">
              <Lightbulb className="w-5 h-5 text-accent" aria-hidden="true" />
              Research interests
            </h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {researchInterests.map((interest) => (
                <div key={interest.number} className="p-5 rounded-xl bg-surface border border-border transition-all duration-300 hover:border-accent/40 hover:-translate-y-0.5">
                  <span className="font-mono text-caption text-accent">{interest.number}</span>
                  <h4 className="font-sans text-body font-semibold text-text-primary mt-2 mb-1.5">{interest.title}</h4>
                  <p className="text-caption text-text-secondary leading-relaxed">{interest.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Active experiments / ongoing research projects */}
        <Reveal>
          <div className="mb-12">
            <h3 className="flex items-center gap-2 font-sans text-xl font-semibold text-text-primary mb-5">
              <FlaskConical className="w-5 h-5 text-accent" aria-hidden="true" />
              Active experiments & ongoing research projects
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {activeExperiments.map((item) => (
                <div key={item.id} className="p-5 rounded-xl bg-surface border border-border flex flex-col transition-all duration-300 hover:border-accent/40 hover:-translate-y-0.5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="eyebrow">{item.area}</span>
                    {item.status && <span className="font-mono text-caption text-text-muted whitespace-nowrap">{item.status}</span>}
                  </div>
                  <h4 className="font-sans text-body-lg font-semibold text-text-primary mb-1.5">{item.title}</h4>
                  <p className="text-body-sm text-text-secondary leading-relaxed flex-1">{item.description}</p>
                  {item.href && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-3 text-caption font-medium text-accent hover:text-accent-muted transition-colors"
                    >
                      <span>{item.linkLabel || 'Learn more'}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Publications */}
          <Reveal>
            <div className="h-full">
              <h3 className="flex items-center gap-2 font-sans text-xl font-semibold text-text-primary mb-5">
                <BookOpen className="w-5 h-5 text-accent" aria-hidden="true" />
                Publications & writing
              </h3>
              <ul className="space-y-3">
                {publications.map((pub, i) => (
                  <li key={i} className="p-4 rounded-xl bg-surface border border-border transition-all duration-300 hover:border-accent/40 hover:-translate-y-0.5">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="eyebrow">{pub.type}</span>
                      {pub.venue && <span className="font-mono text-caption text-text-muted">· {pub.venue}</span>}
                    </div>
                    <h4 className="font-sans text-body font-semibold text-text-primary">{pub.title}</h4>
                    {pub.href && (
                      <a
                        href={pub.href}
                        target={pub.href.startsWith('http') ? '_blank' : undefined}
                        rel={pub.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="inline-flex items-center gap-1.5 mt-2 text-caption font-medium text-accent hover:text-accent-muted transition-colors"
                      >
                        <span>{pub.linkLabel || 'Read'}</span>
                        {pub.href.startsWith('http') && <ExternalLink className="w-3 h-3" aria-hidden="true" />}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-caption text-text-muted">No formal peer-reviewed publications listed; entries above are existing public writing, documentation, and sanitized case studies.</p>
            </div>
          </Reveal>

          {/* Technical documentation */}
          <Reveal delay={100}>
            <div className="h-full">
              <h3 className="flex items-center gap-2 font-sans text-xl font-semibold text-text-primary mb-5">
                <FileText className="w-5 h-5 text-accent" aria-hidden="true" />
                Technical documentation
              </h3>
              <ul className="space-y-3">
                {technicalDocumentation.map((doc, i) => (
                  <li key={i} className="p-4 rounded-xl bg-surface border border-border transition-all duration-300 hover:border-accent/40 hover:-translate-y-0.5">
                    <span className="eyebrow block mb-1">{doc.type}</span>
                    <h4 className="font-sans text-body font-semibold text-text-primary">{doc.title}</h4>
                    <a
                      href={doc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 mt-2 text-caption font-medium text-accent hover:text-accent-muted transition-colors"
                    >
                      <span>Open documentation</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
