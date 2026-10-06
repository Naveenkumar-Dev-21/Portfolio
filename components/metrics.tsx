'use client'

import { heroStats } from '@/lib/data'
import { HeroStat } from '@/lib/types'
import { ShieldCheck, Bug, Laptop, CheckCircle2 } from 'lucide-react'

const statIcons = [Bug, ShieldCheck, Laptop, CheckCircle2]

export function Metrics() {
  return (
    <section className="py-12 border-y border-border/80 bg-surface/40 backdrop-blur-sm" aria-label="Impact and credentials">
      <div className="max-w-7xl mx-auto px-container">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {heroStats.map((stat: HeroStat, index: number) => {
            const Icon = statIcons[index % statIcons.length]
            return (
              <div
                key={index}
                className="group relative p-5 md:p-6 rounded-xl bg-surface border border-border hover:border-accent/40 hover:shadow-card-hover transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-2">
                  <dt className="font-sans text-3xl sm:text-4xl md:text-5xl font-extrabold text-text-primary tracking-tight group-hover:text-accent transition-colors">
                    {stat.value}
                  </dt>
                  <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                    <Icon className="w-5 h-5 text-accent" aria-hidden="true" />
                  </div>
                </div>
                <dd className="text-body-sm font-semibold text-text-primary mt-1">{stat.label}</dd>
                {stat.sublabel && (
                  <p className="text-caption text-text-muted mt-0.5">{stat.sublabel}</p>
                )}
              </div>
            )
          })}
        </dl>
      </div>
    </section>
  )
}