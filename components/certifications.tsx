'use client'

import { certifications } from '@/lib/data'
import { Certification } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react'

export function Certifications() {
  return (
    <section id="certifications" className="py-section" aria-labelledby="certifications-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 07" 
          title="Verified Certifications" 
          subtitle="Industry-recognized certifications across cloud architecture, development, and cybersecurity operations."
        />

        <div className="grid md:grid-cols-2 gap-6 mt-8">
          {certifications.map((cert: Certification, index: number) => (
            <article 
              key={index} 
              className="group bg-surface border border-border rounded-2xl p-6 flex items-start gap-4 transition-all duration-300 hover:border-accent/40 hover:shadow-card-hover"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                <Award className="w-6 h-6 text-accent" aria-hidden="true" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="font-sans text-body-lg font-bold text-text-primary group-hover:text-accent transition-colors">
                    {cert.name}
                  </h3>
                </div>

                <p className="text-body-sm font-medium text-text-secondary">
                  {cert.issuer}
                </p>

                <div className="mt-4 pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-caption">
                  <span className="font-mono text-text-muted bg-surface-elevated border border-border px-2.5 py-0.5 rounded-md">
                    {cert.category || 'Cybersecurity'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium text-accent">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Verified Credential
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}