'use client'

import { useState } from 'react'
import { projects } from '@/lib/data'
import { ProjectCard } from './project-card'
import { Reveal } from './reveal'
import { Project } from '@/lib/types'

type FilterKey = 'all' | 'live' | 'lab' | 'wip'

const counts = {
  all: projects.length,
  live: projects.filter((p) => p.status === 'live').length,
  lab: projects.filter((p) => p.status === 'lab').length,
  wip: projects.filter((p) => p.status === 'wip').length,
}

export function Projects() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')

  const filteredProjects = projects.filter((project) => activeFilter === 'all' || project.status === activeFilter)

  const filters: { key: FilterKey; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'live', label: 'Production', count: counts.live },
    { key: 'lab', label: 'Security labs', count: counts.lab },
    { key: 'wip', label: 'In progress', count: counts.wip },
  ]

  return (
    <section id="projects" className="py-section scroll-mt-20" aria-labelledby="projects-heading">
      <div className="max-w-7xl mx-auto px-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="eyebrow text-accent block mb-3">{`// 03`}</span>
            <h2 id="projects-heading" className="font-sans text-heading-1 font-semibold text-text-primary tracking-tight text-balance">
              Projects
            </h2>
            <p className="mt-3 text-body-lg text-text-secondary max-w-2xl leading-relaxed">
              Production applications, self-hosted security-monitoring labs, and active research tooling.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 p-1 bg-surface border border-border rounded-lg w-fit self-start md:self-end" role="group" aria-label="Filter projects">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                aria-pressed={activeFilter === f.key}
                className={`px-3 py-1.5 rounded-md text-caption font-medium transition-colors ${
                  activeFilter === f.key ? 'bg-accent text-background font-semibold' : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {f.label} ({f.count})
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project, i) => (
            <Reveal key={project.id} delay={(i % 3) * 80}>
              <ProjectCard project={project as Project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
