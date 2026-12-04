import { education } from '@/lib/data'
import { EducationItem } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { GraduationCap, MapPin, Calendar } from 'lucide-react'

export function Education() {
  return (
    <section id="education" className="py-section scroll-mt-20 bg-surface/40 border-y border-border" aria-labelledby="education-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading id="education-heading" number="// 08" title="Education" subtitle="Foundational engineering degree and academic track record in computer science." />

        <div className="max-w-3xl">
          <ol className="relative border-l border-border ml-3 space-y-6">
            {education.map((edu: EducationItem, index: number) => (
              <li key={index} className="relative pl-7">
                <span className="absolute -left-3 top-1.5 w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center">
                  <GraduationCap className="w-3 h-3 text-accent" aria-hidden="true" />
                </span>
                <Reveal delay={index * 60}>
                  <article className="rounded-2xl bg-surface border border-border p-6 transition-all duration-300 hover:border-accent/40">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
                      <h3 className="font-sans text-xl font-semibold text-text-primary">{edu.institution}</h3>
                      <span className="inline-flex items-center gap-1.5 font-mono text-caption font-semibold text-accent bg-accent/10 border border-accent/20 px-3 py-1 rounded-full w-fit">
                        {edu.detail}
                      </span>
                    </div>
                    <p className="text-body font-medium text-text-secondary mb-4">{edu.degree}</p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-body-sm text-text-muted pt-3 border-t border-border">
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
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
