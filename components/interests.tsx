'use client'

import { interests } from '@/lib/data'
import { Interest } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Lock, Search, Eye, ShieldAlert } from 'lucide-react'

const interestIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'Penetration Testing': Lock,
  'Threat Intelligence': Search,
  'Digital Forensics': Eye,
  'Incident Response': ShieldAlert,
}

export function Interests() {
  return (
    <section id="interests" className="py-section bg-surface/30 border-y border-border/60" aria-labelledby="interests-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 06" 
          title="Research Domains" 
          subtitle="Core subject areas driving continuous investigation, tool experimentation, and academic study."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {interests.map((interest: Interest, index: number) => {
            const Icon = interestIcons[interest.title] || Lock
            return (
              <article 
                key={index} 
                className="group relative bg-surface border border-border rounded-2xl p-6 transition-all duration-300 hover:border-accent/40 hover:shadow-card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-2xl font-bold text-text-muted group-hover:text-accent transition-colors">
                      {interest.number}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                      <Icon className="w-5 h-5 text-accent" aria-hidden="true" />
                    </div>
                  </div>

                  <h3 className="font-sans text-lg font-bold text-text-primary mb-2 group-hover:text-accent transition-colors">
                    {interest.title}
                  </h3>

                  <p className="text-body-sm text-text-secondary leading-relaxed">
                    {interest.description}
                  </p>
                </div>

                <div className="pt-4 mt-6 border-t border-border/60 flex items-center gap-1.5 text-caption font-mono text-accent">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  <span>Active Investigation</span>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}