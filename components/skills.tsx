'use client'

import { skillGroups } from '@/lib/data'
import { SkillGroup } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { SkillIcon } from './skill-icon'
import { ShieldAlert, Terminal, Code2, Globe, Server } from 'lucide-react'

const groupIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'Cybersecurity': ShieldAlert,
  'Security Tools': Terminal,
  'Programming': Code2,
  'Web Development': Globe,
  'Infrastructure': Server,
}

export function Skills() {
  return (
    <section id="skills" className="py-section bg-surface/30 border-y border-border/60" aria-labelledby="skills-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading 
          number="// 04" 
          title="Technical Competencies" 
          subtitle="Core toolkit and proficiency spanning offensive security, system administration, and modern software development."
        />

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {skillGroups.map((group: SkillGroup, groupIndex: number) => {
            const GroupIcon = groupIcons[group.label] || Terminal
            return (
              <div 
                key={groupIndex} 
                className="bg-surface border border-border rounded-2xl p-6 transition-all duration-300 hover:border-accent/40 hover:shadow-card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5 pb-3 border-b border-border/70">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                        <GroupIcon className="w-5 h-5 text-accent" />
                      </div>
                      <h3 className="font-sans text-body-lg font-bold text-text-primary">
                        {group.label}
                      </h3>
                    </div>
                    <span className="font-mono text-caption text-text-muted px-2 py-0.5 rounded bg-surface-elevated border border-border/60">
                      {group.items.length} items
                    </span>
                  </div>

                  <ul className="grid grid-cols-1 gap-2">
                    {group.items.map((item, index) => (
                      <li 
                        key={index} 
                        className="flex items-center gap-3 px-3 py-2 rounded-lg bg-surface-elevated/50 border border-border/50 hover:bg-surface-elevated hover:border-accent/30 transition-colors"
                      >
                        <span className="flex items-center justify-center w-7 h-7 rounded-md bg-surface border border-border/70 flex-shrink-0">
                          <SkillIcon name={item} className="w-4 h-4" />
                        </span>
                        <span className="text-body-sm font-medium text-text-secondary">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}