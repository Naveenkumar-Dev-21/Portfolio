'use client'

import { experience, leadership } from '@/lib/data'
import { ExperienceItem, LeadershipItem } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { VulnerabilityAdvisory } from './vulnerability-advisory'
import { ShieldCheck, Award, Calendar, MapPin, CheckCircle2, Lock } from 'lucide-react'

export function Experience() {
  return (
    <section id="experience" className="py-section bg-surface/30 border-y border-border/60" aria-labelledby="experience-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 02" 
          title="Practical Experience & Research" 
          subtitle="Authorized security assessments, vulnerability research, and technical leadership."
        />

        <div className="space-y-12 mt-8">
          {experience.map((exp: ExperienceItem) => (
            <article 
              key={exp.id} 
              className="hud-card cyber-brackets p-6 sm:p-8 md:p-10 shadow-sm relative overflow-hidden"
            >
              {/* Subtle top indicator bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent via-accent/50 to-transparent" />

              {/* Title & Organization Header */}
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-caption font-mono text-accent mb-3">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{exp.period}</span>
                  </div>
                  <h3 className="font-sans text-2xl sm:text-3xl font-bold text-text-primary">
                    {exp.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-body font-medium text-text-secondary">
                    <span>{exp.organization}</span>
                    <span className="text-text-muted">·</span>
                    <span className="flex items-center gap-1 text-body-sm text-text-muted">
                      <MapPin className="w-3.5 h-3.5" />
                      {exp.location}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col lg:items-end gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption font-semibold text-accent bg-surface-elevated border border-accent/30 px-3 py-1.5 rounded-lg w-fit shadow-[0_0_15px_rgba(74,222,128,0.15)]">
                    <ShieldCheck className="w-4 h-4" />
                    AUTHORIZED INTERNAL TESTING
                  </span>
                </div>
              </div>

              {exp.authorization && (
                <div className="p-3 rounded-lg bg-surface-elevated/80 border border-border/80 text-caption font-mono text-text-muted mb-6 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-accent flex-shrink-0" />
                  <span>{exp.authorization}</span>
                </div>
              )}

              {/* Security Metrics Strip */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-8 p-4 sm:p-5 bg-surface-elevated/60 rounded-xl border border-border/70">
                {exp.metrics.map((metric, index) => (
                  <div key={index} className="text-center p-2 rounded-lg bg-surface border border-border/50">
                    <div className="font-sans text-2xl sm:text-3xl font-extrabold text-accent text-glow">
                      {metric.value}
                    </div>
                    <div className="text-caption font-mono text-text-muted tracking-wider uppercase text-[11px] mt-1">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Highlights Checklist */}
              <div className="space-y-3">
                <h4 className="font-sans text-body-sm font-semibold text-text-primary uppercase tracking-wider mb-2">
                  Key Responsibilities & Deliverables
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
          ))}

          {/* Dedicated CVSS 9.8 Vulnerability Advisory Radar */}
          <VulnerabilityAdvisory />

          {/* Leadership Section */}
          <div className="pt-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-caption font-mono text-accent font-semibold tracking-wider uppercase block mb-1">
                  COMMUNITY LEADERSHIP
                </span>
                <h3 className="font-sans text-2xl font-bold text-text-primary">
                  Student Organization Leadership
                </h3>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {leadership.map((role: LeadershipItem, index: number) => (
                <div 
                  key={index} 
                  className="hud-card flex items-start gap-4 p-5 rounded-xl shadow-sm"
                >
                  <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                    <Award className="w-6 h-6 text-accent" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-sans text-body-lg font-bold text-text-primary truncate">
                        {role.role}
                      </h4>
                      <span className="font-mono text-caption text-accent px-2 py-0.5 rounded bg-accent/10 whitespace-nowrap">
                        {role.period}
                      </span>
                    </div>
                    <p className="text-body-sm text-text-secondary mt-1">
                      {role.organization}
                    </p>
                    <p className="text-caption text-text-muted mt-2">
                      Organized technical workshops, CTF training, and peer-to-peer programming mentoring.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}