'use client'

import { education } from '@/lib/data'
import { EducationItem } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { GraduationCap, MapPin, Calendar, CheckCircle } from 'lucide-react'

export function Education() {
  return (
    <section id="education" className="py-section bg-surface/30 border-y border-border/60" aria-labelledby="education-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 08" 
          title="Academic Education" 
          subtitle="Foundational engineering degree and academic track record in computer science."
        />

        <div className="max-w-3xl mt-8">
          <ol className="relative border-l-2 border-border/80 ml-4 md:ml-6 space-y-8">
            {education.map((edu: EducationItem, index: number) => (
              <li key={index} className="relative pl-6 md:pl-8">
                {/* Timeline Dot Indicator */}
                <span className="absolute -left-[17px] top-1.5 w-8 h-8 rounded-full bg-surface border-2 border-accent flex items-center justify-center shadow-sm">
                  <GraduationCap className="w-4 h-4 text-accent" aria-hidden="true" />
                </span>

                {/* Timeline Content Card */}
                <article className="bg-surface border border-border rounded-2xl p-6 transition-all duration-300 hover:border-accent/40 hover:shadow-card-hover">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                    <h3 className="font-sans text-xl font-bold text-text-primary">
                      {edu.institution}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 font-mono text-caption font-semibold text-accent bg-accent/10 border border-accent/20 px-3 py-1 rounded-full w-fit">
                      {edu.detail}
                    </span>
                  </div>

                  <p className="text-body font-medium text-text-secondary mb-4">
                    {edu.degree}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-text-muted pt-3 border-t border-border/70">
                    <span className="inline-flex items-center gap-1.5 font-mono">
                      <Calendar className="w-4 h-4 text-accent" aria-hidden="true" />
                      {edu.period}
                    </span>
                    {edu.location && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-accent" aria-hidden="true" />
                        {edu.location}
                      </span>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}