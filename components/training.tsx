import { ctfPlatforms } from '@/lib/data'
import { CTFPlatform } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { ExternalLink, Terminal, Award, Bug, Info, type LucideIcon } from 'lucide-react'

const platformIcons: Record<string, LucideIcon> = {
  'TryHackMe': Terminal,
  'Cylab Academy': Award,
  'OverTheWire': Bug,
}

export function Training() {
  return (
    <section id="practice" className="py-section scroll-mt-20 bg-surface/40 border-y border-border" aria-labelledby="training-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="training-heading"
          number="// 06"
          title="Security Practice & CTFs"
          subtitle="Continuous hands-on offensive and defensive training, vulnerability labs, and wargame progression."
        />

        <div className="grid md:grid-cols-3 gap-6">
          {ctfPlatforms.map((platform: CTFPlatform, index: number) => {
            const Icon = platformIcons[platform.name] || Terminal
            return (
              <Reveal key={index} delay={index * 80}>
                <article className="flex flex-col justify-between rounded-2xl bg-surface border border-border p-6 h-full transition-all duration-300 hover:border-accent/40">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-accent" aria-hidden="true" />
                      </div>
                      {platform.status && <span className="font-mono text-caption text-text-muted">{platform.status}</span>}
                    </div>
                    <h3 className="font-sans text-xl font-semibold text-text-primary mb-1">{platform.name}</h3>
                    <p className="font-mono text-body-sm text-text-muted mb-6">{platform.handle}</p>
                  </div>
                  <a
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg bg-surface-elevated hover:bg-accent/10 border border-border hover:border-accent/30 text-body-sm font-medium text-text-secondary hover:text-accent transition-all"
                    aria-label={`View ${platform.name} profile`}
                  >
                    <span>View public profile</span>
                    <ExternalLink className="w-4 h-4 text-accent" aria-hidden="true" />
                  </a>
                </article>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-8 p-5 md:p-6 bg-surface-elevated border border-border rounded-xl flex items-start gap-4">
          <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Info className="w-5 h-5 text-accent" aria-hidden="true" />
          </div>
          <div>
            <h4 className="font-sans text-body font-semibold text-text-primary mb-1">Platform verification</h4>
            <p className="text-body-sm text-text-secondary leading-relaxed">
              Live statistics (global leaderboards, room-completion badges, and solve streaks) require authenticated platform
              credentials. Each profile link directs to the official account where progression can be independently audited.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
