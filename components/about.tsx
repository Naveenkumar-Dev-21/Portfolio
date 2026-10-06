'use client'

import { personalInfo } from '@/lib/data'
import { SectionHeading } from './section-heading'
import { Shield, MapPin, GraduationCap, Terminal, CheckCircle2, ArrowRight } from 'lucide-react'

const focusAreas = [
  { title: 'Offensive Security & Red Teaming', desc: 'Network reconnaissance, service enumeration, and web vulnerability analysis' },
  { title: 'Vulnerability Research & TTPs', desc: 'Systematic exploit validation, CVSS scoring, and remediation guidance' },
  { title: 'Blue Team Operations & SIEM', desc: 'Centralized log aggregation, intrusion detection with Wazuh, and threat triage' },
  { title: 'Full-Stack Software Engineering', desc: 'Architecting secure MERN applications and robust desktop tooling' },
]

export function About() {
  return (
    <section id="about" className="py-section" aria-labelledby="about-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 01" 
          title="About Me" 
          subtitle="Offensive security researcher and software builder based in Tamil Nadu, India."
        />

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start mt-8">
          {/* Main Story & Philosophy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 md:p-8 rounded-2xl bg-surface border border-border shadow-sm">
              <h3 className="font-sans text-2xl md:text-3xl font-bold text-text-primary mb-4 leading-snug">
                Securing digital infrastructure by understanding how adversaries break it.
              </h3>

              <div className="space-y-4 text-body text-text-secondary leading-relaxed">
                <p>
                  I am an Information Technology student and penetration tester at Kongu Engineering College. 
                  I co-founded and actively contribute to the institution's official IT Penetration Testing Team, 
                  where I perform authorized offensive security assessments across university digital assets.
                </p>

                <p>
                  To date, I have discovered and reported <strong className="text-text-primary font-semibold">9+ critical vulnerabilities</strong> (reaching up to CVSS 9.8), 
                  coordinating with development and network administrators to remediate each flaw and thoroughly validate patches.
                </p>

                <p>
                  My philosophy bridges offensive research and practical software engineering. Beyond attacking endpoints, 
                  I design production web applications, maintain self-hosted enterprise security monitoring labs (Wazuh SIEM), 
                  and write clear technical documentation.
                </p>
              </div>

              {/* Fast Bio Highlights */}
              <div className="grid sm:grid-cols-2 gap-3 mt-8 pt-6 border-t border-border">
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <MapPin className="w-4 h-4 text-accent flex-shrink-0" />
                  <span>{personalInfo.location}</span>
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <GraduationCap className="w-4 h-4 text-accent flex-shrink-0" />
                  <span>B.Tech IT · Kongu Eng. College</span>
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <Shield className="w-4 h-4 text-accent flex-shrink-0" />
                  <span>Authorized Collegiate Pen-Tester</span>
                </div>
                <div className="flex items-center gap-2.5 text-body-sm text-text-secondary">
                  <Terminal className="w-4 h-4 text-accent flex-shrink-0" />
                  <span>Active CTF & Blue-Team Practitioner</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Focus Areas & Security Mindset */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 md:p-8 rounded-2xl bg-surface-elevated/70 border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-sans text-xl font-bold text-text-primary">
                  Core Specializations
                </h3>
                <span className="text-caption font-mono text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                  ACTIVE FOCUS
                </span>
              </div>

              <div className="space-y-4">
                {focusAreas.map((area, index) => (
                  <div 
                    key={index}
                    className="p-4 rounded-xl bg-surface border border-border/80 hover:border-accent/40 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
                      <h4 className="font-sans text-body-sm font-semibold text-text-primary">
                        {area.title}
                      </h4>
                    </div>
                    <p className="text-caption text-text-secondary pl-6 leading-relaxed">
                      {area.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-border">
                <a
                  href="#experience"
                  className="inline-flex items-center gap-2 text-body-sm font-medium text-accent hover:text-accent-muted transition-colors"
                >
                  <span>Review practical security engagements</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}