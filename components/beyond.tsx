import { aboutMe } from '@/lib/data'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { BookOpen, Feather, Compass } from 'lucide-react'

export function Beyond() {
  return (
    <section id="beyond" className="py-section scroll-mt-20" aria-labelledby="beyond-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading id="beyond-heading" number="// 09" title="Beyond" subtitle="Creative writing, world-building, and narratives at the intersection of tech and fiction." />

        <Reveal>
          <div className="max-w-4xl rounded-2xl bg-surface border border-border p-6 sm:p-8">
            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-14 h-14 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                <Feather className="w-7 h-7 text-accent" aria-hidden="true" />
              </div>
              <div className="space-y-4">
                <div>
                  <span className="eyebrow block mb-1">Creative endeavors & comics</span>
                  <h3 className="font-sans text-2xl font-semibold text-text-primary">Author of &quot;Twin Protocol&quot;</h3>
                </div>
                <p className="text-body-lg text-text-secondary leading-relaxed">{aboutMe}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-3 py-1.5 rounded-lg">
                    <BookOpen className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    Creative storytelling
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-3 py-1.5 rounded-lg">
                    <Compass className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    Mythology & world-building
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
