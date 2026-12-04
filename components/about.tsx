import { personalInfo } from '@/lib/data'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { MapPin, GraduationCap, ShieldCheck, Terminal, ArrowRight } from 'lucide-react'

const focusAreas = [
  { title: 'Offensive Security & Red Teaming', desc: 'Network reconnaissance, service enumeration, and web vulnerability analysis.' },
  { title: 'Vulnerability Research & TTPs', desc: 'Systematic exploit validation, CVSS scoring, responsible disclosure, and remediation guidance.' },
  { title: 'Blue Team Operations & SIEM', desc: 'Centralized log aggregation, intrusion detection with Wazuh, and threat triage.' },
  { title: 'Full-Stack Software Engineering', desc: 'Architecting secure MERN applications and reliable desktop tooling.' },
]

export function About() {
  return (
    <section id="about" className="py-section scroll-mt-20" aria-labelledby="about-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="about-heading"
          number="// 01"
          title="About"
          subtitle="A concise professional introduction to my cybersecurity and engineering background."
        />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <Reveal className="lg:col-span-7">
            <div className="p-6 md:p-8 rounded-2xl bg-surface border border-border">
              <h3 className="font-sans text-2xl md:text-3xl font-semibold text-text-primary mb-4 leading-snug text-balance">
                Securing digital infrastructure by understanding how adversaries break it.
              </h3>

              <div className="space-y-4 text-body text-text-secondary leading-relaxed">
                <p>
                  I am an Information Technology student at Kongu Engineering College and a penetration tester.
                  I co-founded and actively contribute to the institution&apos;s official IT Penetration Testing Team,
                  where I perform authorized offensive security assessments across university digital assets.
                </p>
                <p>
                  To date, I have discovered and responsibly disclosed <strong className="text-text-primary font-semibold">9+ critical vulnerabilities</strong>{' '}
                  (reaching up to CVSS 9.8), coordinating with development and network administrators to remediate each
                  flaw and thoroughly validate patches. All testing is conducted under formal written authorization.
                </p>
                <p>
                  My work bridges offensive research and practical software engineering. Beyond security assessment,
                  I build production web applications, maintain a self-hosted enterprise security-monitoring lab
                  (Wazuh SIEM), and write clear technical documentation.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 mt-8 pt-6 border-t border-border">
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <MapPin className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
                  <span>{personalInfo.location}</span>
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <GraduationCap className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
                  <span>B.Tech IT · Kongu Engineering College</span>
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <ShieldCheck className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
                  <span>Authorized collegiate penetration tester</span>
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <Terminal className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
                  <span>Active CTF & blue-team practitioner</span>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={120}>
            <div className="p-6 md:p-8 rounded-2xl bg-surface border border-border h-full">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-sans text-xl font-semibold text-text-primary">Core specializations</h3>
                <span className="eyebrow">Active</span>
              </div>

              <div className="space-y-3">
                {focusAreas.map((area, index) => (
                  <div key={index} className="p-4 rounded-lg bg-surface-elevated border border-border">
                    <h4 className="font-sans text-body-sm font-semibold text-text-primary mb-1">{area.title}</h4>
                    <p className="text-caption text-text-secondary leading-relaxed">{area.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <a
                  href="#experience"
                  className="inline-flex items-center gap-2 text-body-sm font-medium text-accent hover:text-accent-muted transition-colors"
                >
                  <span>Review security engagements</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
