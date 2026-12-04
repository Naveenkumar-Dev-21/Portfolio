import { experience, leadership } from '@/lib/data'
import { ExperienceItem, LeadershipItem } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { VulnerabilityAdvisory } from './vulnerability-advisory'
import { ShieldCheck, Award, MapPin, CheckCircle2, Lock, Bug, Radio, Activity, Server, Cog, FileCheck2, Crosshair } from 'lucide-react'

const securityCapabilities = [
  { icon: Bug, title: 'Vulnerability research', desc: 'Reconnaissance, service enumeration, manual payload validation, CVSS scoring.' },
  { icon: ShieldCheck, title: 'Responsible disclosure', desc: 'Coordinated reporting to system owners; patch verification via retesting.' },
  { icon: Crosshair, title: 'Penetration testing', desc: 'Authorized network & web application assessments under written scope.' },
  { icon: Server, title: 'Wazuh SIEM', desc: 'Self-hosted Wazuh Manager & Indexer; agent log aggregation; rule tuning.' },
  { icon: Activity, title: 'Security monitoring', desc: 'Intrusion detection, log analysis, alert triage, threat hunting basics.' },
  { icon: Cog, title: 'Security engineering', desc: 'Hardening, secure architecture, self-hosted infrastructure, secure software.' },
  { icon: FileCheck2, title: 'Sanitized case studies', desc: 'Detailed technical writeups with sensitive specifics redacted.' },
  { icon: Radio, title: 'Technical reporting', desc: 'Clear remediation guidance and executive-ready findings.' },
]


export function Experience() {
  return (
    <section id="experience" className="py-section scroll-mt-20 bg-surface/40 border-y border-border" aria-labelledby="experience-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="experience-heading"
          number="// 02"
          title="Security Experience"
          subtitle="Authorized penetration testing, vulnerability research with responsible disclosure, security monitoring, and technical leadership."
        />

        <div className="space-y-10 mt-2">
          {experience.map((exp: ExperienceItem) => (
            <Reveal key={exp.id}>
              <article className="rounded-2xl bg-surface border border-border p-6 sm:p-8">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-accent/10 border border-accent/25 text-caption font-mono text-accent mb-3">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{exp.period}</span>
                    </div>
                    <h3 className="font-sans text-2xl sm:text-3xl font-semibold text-text-primary">
                      {exp.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-body font-medium text-text-secondary">
                      <span>{exp.organization}</span>
                      <span className="text-text-muted">·</span>
                      <span className="flex items-center gap-1 text-body-sm text-text-muted">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        {exp.location}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-caption font-semibold text-accent bg-surface-elevated border border-accent/30 px-3 py-1.5 rounded-lg w-fit">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    AUTHORIZED INTERNAL TESTING
                  </span>
                </div>

                {exp.authorization && (
                  <div className="p-3 rounded-lg bg-surface-elevated border border-border text-caption font-mono text-text-muted mb-6 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
                    <span>{exp.authorization}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                  {exp.metrics.map((metric, index) => (
                    <div key={index} className="text-center p-3 rounded-lg bg-surface-elevated border border-border">
                      <div className="font-mono text-xl sm:text-2xl font-semibold text-accent">{metric.value}</div>
                      <div className="text-caption font-mono text-text-muted tracking-wider uppercase mt-1">{metric.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h4 className="font-sans text-body-sm font-semibold text-text-primary uppercase tracking-wider">
                    Key responsibilities & deliverables
                  </h4>
                  <ul className="space-y-3">
                    {exp.highlights.map((highlight, index) => (
                      <li key={index} className="flex items-start gap-3 text-body text-text-secondary leading-relaxed">
                        <ShieldCheck className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}

          {/* Security capability coverage */}
          <Reveal>
            <div>
              <h3 className="font-sans text-xl font-semibold text-text-primary mb-5">Security capability coverage</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {securityCapabilities.map((cap, index) => {
                  const Icon = cap.icon
                  return (
                    <div key={index} className="p-4 rounded-xl bg-surface border border-border">
                      <Icon className="w-5 h-5 text-accent mb-3" aria-hidden="true" />
                      <h4 className="font-sans text-body-sm font-semibold text-text-primary mb-1">{cap.title}</h4>
                      <p className="text-caption text-text-secondary leading-relaxed">{cap.desc}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          </Reveal>

          {/* Sanitized technical case study */}
          <Reveal>
            <VulnerabilityAdvisory />
          </Reveal>

          {/* Leadership */}
          <Reveal>
            <div>
              <span className="eyebrow block mb-1">Community leadership</span>
              <h3 className="font-sans text-2xl font-semibold text-text-primary mb-5">Student organization leadership</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {leadership.map((role: LeadershipItem, index: number) => (
                  <div key={index} className="flex items-start gap-4 p-5 rounded-xl bg-surface border border-border">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                      <Award className="w-6 h-6 text-accent" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-sans text-body-lg font-semibold text-text-primary">{role.role}</h4>
                        <span className="font-mono text-caption text-accent px-2 py-0.5 rounded bg-accent/10 whitespace-nowrap">{role.period}</span>
                      </div>
                      <p className="text-body-sm text-text-secondary mt-1">{role.organization}</p>
                      <p className="text-caption text-text-muted mt-2">
                        Organized technical workshops, CTF training, and peer-to-peer programming mentoring.
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
