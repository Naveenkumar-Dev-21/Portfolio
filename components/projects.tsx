'use client'

import { useState } from 'react'
import { projects } from '@/lib/data'
import { SectionHeading } from './section-heading'
import { ProjectCard } from './project-card'
import { Project } from '@/lib/types'

type FilterKey = 'all' | 'live' | 'lab' | 'wip'

export function Projects() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')

  const filteredProjects = projects.filter((project) => {
    if (activeFilter === 'all') return true
    return project.status === activeFilter
  })

  return (
    <section id="projects" className="py-section" aria-labelledby="projects-heading">
      <div className="max-w-7xl mx-auto px-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <SectionHeading 
            number="// 03" 
            title="Featured Projects" 
            subtitle="Production web applications, self-hosted security monitoring labs, and ongoing research tools."
          />

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-2 p-1.5 bg-surface-elevated/80 border border-border rounded-xl w-fit self-start md:self-end">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-caption font-mono font-medium transition-all ${
                activeFilter === 'all'
                  ? 'bg-accent text-white dark:text-zinc-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              All ({projects.length})
            </button>
            <button
              onClick={() => setActiveFilter('live')}
              className={`px-3 py-1.5 rounded-lg text-caption font-mono font-medium transition-all ${
                activeFilter === 'live'
                  ? 'bg-accent text-white dark:text-zinc-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Production (2)
            </button>
            <button
              onClick={() => setActiveFilter('lab')}
              className={`px-3 py-1.5 rounded-lg text-caption font-mono font-medium transition-all ${
                activeFilter === 'lab'
                  ? 'bg-accent text-white dark:text-zinc-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Security Labs (2)
            </button>
            <button
              onClick={() => setActiveFilter('wip')}
              className={`px-3 py-1.5 rounded-lg text-caption font-mono font-medium transition-all ${
                activeFilter === 'wip'
                  ? 'bg-accent text-white dark:text-zinc-950 font-bold shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              WIP (1)
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project as Project} />
          ))}
        </div>
      </div>
    </section>
  )
}