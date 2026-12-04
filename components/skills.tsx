import { skillGroups } from '@/lib/data'
import { SkillGroup } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { SkillIcon } from './skill-icon'
import { ShieldAlert, Code2, Server, Brain, type LucideIcon } from 'lucide-react'

const groupIcons: Record<string, LucideIcon> = {
  'Cybersecurity': ShieldAlert,
  'Programming': Code2,
  'Infrastructure and DevOps': Server,
  'AI and Research': Brain,
}

export function Skills() {
  return (
    <section id="skills" className="py-section scroll-mt-20" aria-labelledby="skills-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="skills-heading"
          number="// 05"
          title="Technical Skills"
          subtitle="Existing skills organized into four areas. No arbitrary proficiency percentages."
        />

        <div className="grid md:grid-cols-2 gap-6">
          {skillGroups.map((group: SkillGroup, groupIndex: number) => {
            const GroupIcon = groupIcons[group.label] || Code2
            return (
              <Reveal key={groupIndex} delay={groupIndex * 60}>
                <div className="rounded-2xl bg-surface border border-border p-6 h-full transition-all duration-300 hover:border-accent/30">
                  <div className="flex items-center justify-between mb-5 pb-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center flex-shrink-0">
                        <GroupIcon className="w-5 h-5 text-accent" aria-hidden="true" />
                      </div>
                      <h3 className="font-sans text-body-lg font-semibold text-text-primary">
                        {group.label}
                      </h3>
                    </div>
                    <span className="font-mono text-caption text-text-muted px-2 py-0.5 rounded bg-surface-elevated border border-border">
                      {group.items.length}
                    </span>
                  </div>

                  <ul className="flex flex-wrap gap-2">
                    {group.items.map((item, index) => (
                      <li
                        key={index}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-elevated border border-border text-body-sm text-text-secondary transition-all duration-200 hover:border-accent/40 hover:text-text-primary hover:-translate-y-0.5"
                      >
                        <SkillIcon name={item} className="w-4 h-4" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
