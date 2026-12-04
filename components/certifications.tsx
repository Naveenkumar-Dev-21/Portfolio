import { certifications, achievements, hackathons, ctfPlatforms } from '@/lib/data'
import { Certification, Achievement, CTFPlatform } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { Award, CheckCircle2, ExternalLink, Trophy, Flag, Medal } from 'lucide-react'

export function Certifications() {
  return (
    <section id="certifications" className="py-section scroll-mt-20" aria-labelledby="certifications-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="certifications-heading"
          number="// 07"
          title="Certifications & Achievements"
          subtitle="Industry-recognized certifications, CTF achievements, hackathons, and technical competitions."
        />

        {/* Certifications */}
        <Reveal>
          <div className="mb-12">
            <h3 className="font-sans text-xl font-semibold text-text-primary mb-5">Certifications</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {certifications.map((cert: Certification, index: number) => (
                <article key={index} className="group relative rounded-2xl bg-surface border border-border p-6 flex items-start gap-4 transition-all duration-300 hover:border-accent/40 hover:-translate-y-0.5 hover:shadow-card-hover overflow-hidden card-shine">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:bg-accent/20 group-hover:scale-105">
                    <Award className="w-6 h-6 text-accent" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-sans text-body-lg font-semibold text-text-primary transition-colors group-hover:text-accent">{cert.name}</h4>
                    <p className="text-body-sm font-medium text-text-secondary mt-0.5">{cert.issuer}</p>
                    <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-caption">
                      <span className="font-mono text-text-muted bg-surface-elevated border border-border px-2.5 py-0.5 rounded-md">{cert.category || 'Cybersecurity'}</span>
                      {cert.verifyUrl ? (
                        <a
                          href={cert.verifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono font-medium text-accent hover:text-accent-muted transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Verify credential
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-mono font-medium text-accent">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          {cert.date || 'Verified'}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Achievements */}
        <Reveal delay={80}>
          <div className="mb-10">
            <h3 className="font-sans text-xl font-semibold text-text-primary mb-5 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent" aria-hidden="true" />
              Achievements
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {achievements.map((a: Achievement, i: number) => (
                <div key={i} className="rounded-xl bg-surface border border-border p-5">
                  <div className="flex items-start gap-3">
                    <Medal className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <h4 className="font-sans text-body font-semibold text-text-primary">{a.title}</h4>
                      {a.organization && <p className="text-body-sm text-text-secondary mt-0.5">{a.organization}</p>}
                      {a.detail && <p className="text-caption text-text-muted mt-1.5 leading-relaxed">{a.detail}</p>}
                      {a.href && (
                        <a
                          href={a.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-2 text-caption font-medium text-accent hover:text-accent-muted transition-colors"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* CTF achievements */}
        <Reveal delay={120}>
          <div className="mb-10">
            <h3 className="font-sans text-xl font-semibold text-text-primary mb-5 flex items-center gap-2">
              <Flag className="w-5 h-5 text-accent" aria-hidden="true" />
              CTF achievements
            </h3>
            <div className="grid sm:grid-cols-3 gap-4">
              {ctfPlatforms.map((p: CTFPlatform, i: number) => (
                <a
                  key={i}
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-surface border border-border p-5 hover:border-accent/40 transition-colors block"
                >
                  <span className="eyebrow block mb-1">{p.status || 'CTF'}</span>
                  <span className="font-sans text-body font-semibold text-text-primary block">{p.name}</span>
                  <span className="font-mono text-caption text-text-muted">{p.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Hackathons & technical competitions */}
        <Reveal delay={160}>
          <div>
            <h3 className="font-sans text-xl font-semibold text-text-primary mb-5">Hackathons & technical competitions</h3>
            {hackathons.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4" />
            ) : (
              <p className="text-body-sm text-text-secondary rounded-xl bg-surface border border-border p-5">
                CTF challenges and wargames are listed under CTF achievements above. No additional hackathon entries are
                recorded yet; nothing is invented here.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
