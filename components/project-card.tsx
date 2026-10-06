'use client'

import { Project } from '@/lib/types'
import { ExternalLink, Github, Globe, Server, Terminal, ShieldCheck } from 'lucide-react'

interface ProjectCardProps {
  project: Project
}

const statusStyles: Record<Project['status'], string> = {
  live: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40 shadow-[0_0_10px_rgba(52,211,153,0.15)]',
  lab: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/40 shadow-[0_0_10px_rgba(34,211,238,0.15)]',
  wip: 'bg-amber-500/15 text-amber-400 border-amber-500/40 shadow-[0_0_10px_rgba(251,191,36,0.15)]',
}

const statusLabels: Record<Project['status'], string> = {
  live: 'PROD DEPLOYED',
  lab: 'SECURITY LAB',
  wip: 'ACTIVE DEV',
}

export function ProjectCard({ project }: ProjectCardProps) {
  const isLiveSite = project.liveHref || (project.href && !project.href.includes('github.com'))
  const hasGithub = project.githubHref || (project.href && project.href.includes('github.com'))

  return (
    <article className="group flex flex-col justify-between hud-card cyber-brackets p-6 shadow-sm hover:shadow-xl transition-all duration-300 relative overflow-hidden">
      {/* Top Dossier Meta Line */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-border/70">
          <div className="flex items-center gap-2">
            <span className={`font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${statusStyles[project.status]}`}>
              ● {statusLabels[project.status]}
            </span>
            <span className="font-mono text-caption text-text-muted">[{project.id}]</span>
          </div>
          <span className="text-caption font-mono text-text-muted tracking-wider uppercase text-[11px]">
            {project.kind}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-sans text-xl font-bold text-text-primary mb-2.5 group-hover:text-accent transition-colors">
          {project.name}
        </h3>

        {/* Description */}
        <p className="text-body-sm text-text-secondary mb-5 leading-relaxed">
          {project.description}
        </p>

        {/* Tech Stack Tags with Cyber Brackets */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.tags.map((tag, index) => (
            <span 
              key={index} 
              className="font-mono text-caption text-text-secondary bg-surface-elevated border border-border/80 px-2 py-0.5 rounded text-[11px] hover:border-accent/40 transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Info & Links */}
      <div className="pt-4 border-t border-border flex items-center justify-between gap-2 mt-auto">
        <span className="font-mono text-caption text-text-muted flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5 text-accent" />
          <span>{project.metric}</span>
        </span>

        <div className="flex items-center gap-2">
          {isLiveSite && (
            <a
              href={project.liveHref || project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-accent hover:text-accent-muted bg-accent/15 hover:bg-accent/25 border border-accent/30 rounded-lg px-3 py-1 transition-colors shadow-sm"
              aria-label={`Visit ${project.name} live`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Live Site</span>
              <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>
          )}

          {hasGithub && (
            <a
              href={project.githubHref || project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-body-sm font-medium text-text-secondary hover:text-text-primary bg-surface-elevated hover:bg-surface border border-border rounded-lg px-2.5 py-1 transition-colors"
              aria-label={`View ${project.name} on GitHub`}
            >
              <Github className="w-3.5 h-3.5" />
              <span>Code</span>
            </a>
          )}
        </div>
      </div>
    </article>
  )
}