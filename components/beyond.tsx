'use client'

import { aboutMe } from '@/lib/data'
import { SectionHeading } from './section-heading'
import { BookOpen, Sparkles, Zap, Feather, Compass } from 'lucide-react'

export function Beyond() {
  return (
    <section id="beyond" className="py-section" aria-labelledby="beyond-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 09" 
          title="Beyond the Terminal" 
          subtitle="Creative writing, world-building, and exploring narratives at the intersection of tech and fiction."
        />

        <div className="max-w-4xl mt-8">
          <div className="relative bg-surface border border-border rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm overflow-hidden">
            {/* Subtle aesthetic accent gradient */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row items-start gap-6">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/25 flex items-center justify-center flex-shrink-0">
                <Feather className="w-7 h-7 text-accent" aria-hidden="true" />
              </div>

              <div className="space-y-6">
                <div>
                  <span className="font-mono text-caption text-accent uppercase tracking-wider font-semibold block mb-1">
                    CREATIVE ENDEAVORS & COMICS
                  </span>
                  <h3 className="font-sans text-2xl font-bold text-text-primary">
                    Author of "Twin Protocol"
                  </h3>
                </div>

                <p className="text-body-lg text-text-secondary leading-relaxed">
                  {aboutMe}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-3 py-1.5 rounded-lg">
                    <Zap className="w-3.5 h-3.5 text-accent" />
                    Twin Protocol Comic
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-3 py-1.5 rounded-lg">
                    <BookOpen className="w-3.5 h-3.5 text-accent" />
                    Creative Storytelling
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-3 py-1.5 rounded-lg">
                    <Compass className="w-3.5 h-3.5 text-accent" />
                    Mythology & World-Building
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-3 py-1.5 rounded-lg">
                    <Sparkles className="w-3.5 h-3.5 text-accent" />
                    Cyberpunk Fiction
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}