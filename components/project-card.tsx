import Image from 'next/image'
import { Project } from '@/lib/types'
import { ExternalLink, Github, Globe, Server, ShieldCheck, Boxes, FlaskConical, Hammer } from 'lucide-react'

interface ProjectCardProps {
  project: Project
}

const statusStyles: Record<Project['status'], string> = {
  live: 'bg-accent/10 text-accent border-accent/30',
  lab: 'bg-surface-elevated text-text-secondary border-border',
  wip: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
}

const statusLabels: Record<Project['status'], string> = {
  live: 'PRODUCTION',
  lab: 'SECURITY LAB',
  wip: 'IN PROGRESS',
}

const kindIcons: Record<Project['status'], React.ComponentType<{ className?: string }>> = {
  live: Boxes,
  lab: ShieldCheck,
  wip: FlaskConical,
}

export function ProjectCard({ project }: ProjectCardProps) {
  const isLiveSite = project.liveHref || (project.href && !project.href.includes('github.com'))
  const hasGithub = project.githubHref || (project.href && project.href.includes('github.com'))
  const KindIcon = kindIcons[project.status] || Hammer

  return (
    <article className="group flex flex-col min-w-0 rounded-2xl bg-surface border border-border hover:border-accent/40 hover:-translate-y-0.5 hover:shadow-card-hover transition-all duration-300 overflow-hidden">
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] bg-surface-elevated border-b border-border overflow-hidden">
        {project.screenshot ? (
          <Image
            src={project.screenshot}
            alt={project.screenshotAlt || `${project.name} screenshot`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : project.diagram ? (
          <>
            <Image
              src={project.diagram}
              alt={project.diagramAlt || `${project.name} architecture diagram`}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-contain bg-[#101915]"
              loading="lazy"
            />
            <span className="absolute bottom-3 left-3 font-mono text-[10px] px-1.5 py-0.5 rounded bg-background/85 border border-border text-text-secondary">
              ARCHITECTURE DIAGRAM
            </span>
          </>
        ) : (
          /* Honest placeholder when no real screenshot exists — not a fake screenshot */
          <div className="absolute inset-0 flex flex-col justify-between p-4" aria-hidden="true">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-border" />
              <span className="w-2 h-2 rounded-full bg-border" />
              <span className="w-2 h-2 rounded-full bg-border" />
              <span className="ml-1 font-mono text-caption text-text-muted">{project.id}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 opacity-60">
              <div className="h-8 rounded bg-surface border border-border" />
              <div className="h-8 rounded bg-surface border border-border" />
              <div className="h-8 rounded bg-surface border border-border" />
            </div>
            <div className="flex items-center justify-center">
              <KindIcon className="w-6 h-6 text-text-muted" />
            </div>
            <div className="text-center">
              <span className="font-mono text-caption text-text-muted">No public screenshot available</span>
            </div>
          </div>
        )}
        <span className={`absolute top-3 right-3 font-mono text-caption font-semibold px-2 py-0.5 rounded-md border ${statusStyles[project.status]}`}>
          {statusLabels[project.status]}
        </span>
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="font-mono text-caption text-text-muted">{project.id}</span>
          <span className="eyebrow truncate">{project.kind}</span>
        </div>

        <h3 className="font-sans text-xl font-semibold text-text-primary mb-2 group-hover:text-accent transition-colors">{project.name}</h3>
        <p className="text-body-sm text-text-secondary mb-4 leading-relaxed">{project.description}</p>

        {project.contribution && (
          <div className="mb-4 p-3 rounded-lg bg-surface-elevated border border-border">
            <span className="eyebrow block mb-1">My contribution</span>
            <p className="text-caption text-text-secondary leading-relaxed">{project.contribution}</p>
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 mb-5">
          {project.tags.map((tag, index) => (
            <span key={index} className="font-mono text-caption text-text-secondary bg-surface-elevated border border-border px-2 py-0.5 rounded transition-colors hover:border-accent/40 hover:text-accent">
              {tag}
            </span>
          ))}
        </div>

        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-2 mt-auto">
          <span className="font-mono text-caption text-text-muted flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span>{project.metric}</span>
          </span>

          <div className="flex items-center gap-2">
            {isLiveSite && (
              <a
                href={project.liveHref || project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-[#0B0D10] bg-accent hover:bg-accent-muted rounded-lg px-3 py-1.5 transition-colors"
                aria-label={`Visit ${project.name} live demo`}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Live demo</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
            {hasGithub && (
              <a
                href={project.githubHref || project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-body-sm font-medium text-text-secondary hover:text-text-primary bg-surface-elevated hover:bg-surface border border-border rounded-lg px-3 py-1.5 transition-colors"
                aria-label={`View ${project.name} source code on GitHub`}
              >
                <Github className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
