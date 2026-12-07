'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import {
  X,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  PenTool,
  Terminal,
  Award,
  Youtube,
  Globe,
  ShieldCheck,
  Check,
  Copy,
  MapPin,
  GraduationCap,
  Trophy,
  Flag,
  BookOpen,
  FlaskConical,
  Feather,
  Send,
  ChevronRight,
  Plane,
} from 'lucide-react'
import {
  personalInfo,
  heroStats,
  securityProfile,
  socialLinks,
  youtube,
  projects,
  activeExperiments,
  publications,
  cyberLabSkillGroups,
  experience,
  leadership,
  certifications,
  achievements,
  ctfPlatforms,
  hackathons,
  education,
  aboutMe,
} from '@/lib/data'
import { LocationId, WORLD_LOCATIONS, WorldLocation } from '@/lib/world-config'
import { SkillIcon } from '@/components/skill-icon'
import { VulnerabilityAdvisory } from '@/components/vulnerability-advisory'
import { CyberTerminal } from '@/components/cyber-terminal'

interface LocationPanelProps {
  locationId: LocationId
  onClose: () => void
  onSelectLocation: (id: LocationId) => void
  onWarpToLocation: (loc: WorldLocation) => void
}

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  pen: PenTool,
  terminal: Terminal,
  award: Award,
}

type ProjectFilter = 'all' | 'live' | 'lab' | 'wip'

export function LocationPanel({
  locationId,
  onClose,
  onSelectLocation,
  onWarpToLocation,
}: LocationPanelProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const [projectFilter, setProjectFilter] = useState<ProjectFilter>('all')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [copiedMsg, setCopiedMsg] = useState(false)
  const [senderName, setSenderName] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')

  const currentLoc = WORLD_LOCATIONS.find((l) => l.id === locationId) ?? WORLD_LOCATIONS[0]

  useEffect(() => {
    closeBtnRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [onClose])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2000)
    } catch {
      /* fallback */
    }
  }

  const handleComposeMailto = (e: React.FormEvent) => {
    e.preventDefault()
    const mailSubject = encodeURIComponent(subject.trim() || `Portfolio Inquiry from ${senderName.trim() || 'Visitor'}`)
    const mailBody = encodeURIComponent(
      `${message.trim() || 'Hello Naveenkumar,'}\n\n— ${senderName.trim() || 'Sent via ForestRanger Portfolio'}`
    )
    window.location.href = `mailto:${personalInfo.email}?subject=${mailSubject}&body=${mailBody}`
  }

  const copyComposedMessage = async () => {
    const formatted = `To: ${personalInfo.email}\nSubject: ${subject || 'Portfolio Inquiry'}\nFrom: ${senderName || 'Visitor'}\n\n${message}`
    try {
      await navigator.clipboard.writeText(formatted)
      setCopiedMsg(true)
      setTimeout(() => setCopiedMsg(false), 2000)
    } catch {
      /* fallback */
    }
  }

  const filteredProjects = projects.filter(
    (p) => projectFilter === 'all' || p.status === projectFilter
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#0B120F]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-panel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-xl hud-glass-strong text-text-primary shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-border bg-[#101915]/90">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-caption px-2 py-0.5 rounded bg-forest text-accent border border-accent/30">
              {currentLoc.code}
            </span>
            <div className="min-w-0">
              <h2 id="location-panel-title" className="font-sans text-lg sm:text-xl font-semibold text-text-primary truncate">
                {currentLoc.name}
              </h2>
              <p className="font-mono text-[11px] text-text-secondary truncate">
                {currentLoc.portfolioFocus} · {currentLoc.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onWarpToLocation(currentLoc)
                onClose()
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface hover:border-accent/50 text-caption font-mono text-text-secondary hover:text-accent transition-colors"
              title="Fly RANGER-01 to this station"
            >
              <Plane className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Fly Here</span>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest border border-accent/30 text-caption font-mono text-accent hover:bg-accent hover:text-[#101915] transition-colors"
              aria-label="Close station panel and return to ship"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Return [ESC]</span>
            </button>
          </div>
        </div>

        {/* Station Quick Switcher */}
        <nav
          aria-label="World stations"
          className="flex items-center gap-1.5 px-4 sm:px-6 py-2 border-b border-border bg-[#121D18]/85 overflow-x-auto"
        >
          {WORLD_LOCATIONS.map((loc) => {
            const active = loc.id === locationId
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(loc.id)}
                className={`px-3 py-1 rounded-md font-mono text-caption whitespace-nowrap transition-colors border ${
                  active
                    ? 'bg-accent text-[#101915] border-accent font-semibold'
                    : 'bg-surface/60 text-text-secondary border-border hover:text-text-primary hover:border-accent/40'
                }`}
              >
                {loc.code} · {loc.shortName}
              </button>
            )
          })}
        </nav>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* 01 LANDING ZONE */}
          {locationId === 'landing' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-8 space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-forest/80 border border-accent/30 font-mono text-caption text-accent">
                    <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                    <span>{personalInfo.alias} · {personalInfo.availability}</span>
                  </div>
                  <h3 className="font-sans text-2xl sm:text-3xl font-semibold text-text-primary">
                    {personalInfo.name}
                  </h3>
                  <p className="font-mono text-body-sm text-accent">
                    {personalInfo.designation}
                  </p>
                  <p className="text-body text-text-secondary leading-relaxed">
                    {personalInfo.bio}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={personalInfo.resume}
                      download
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-[#101915] font-semibold text-body-sm hover:bg-accent-muted transition-colors"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      <span>Download Resume (PDF)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => onSelectLocation('research')}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-border bg-surface text-body-sm font-medium text-text-primary hover:border-accent/50 hover:text-accent transition-colors"
                    >
                      <span>Explore Projects</span>
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="md:col-span-4 flex justify-center">
                  <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-xl overflow-hidden border border-accent/30 bg-surface">
                    <Image
                      src={personalInfo.avatar}
                      alt={`${personalInfo.name} — ${personalInfo.designation}`}
                      fill
                      sizes="208px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="p-3.5 rounded-lg bg-surface/80 border border-border">
                    <div className="font-mono text-2xl font-semibold text-accent">{stat.value}</div>
                    <div className="font-sans text-body-sm font-medium text-text-primary mt-0.5">{stat.label}</div>
                    <div className="font-mono text-[11px] text-text-secondary mt-0.5">{stat.sublabel}</div>
                  </div>
                ))}
              </div>

              {/* Core Profile */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {securityProfile.map((item) => (
                  <div key={item.label} className="p-3.5 rounded-lg bg-forest/35 border border-border">
                    <div className="font-sans text-body-sm font-semibold text-text-primary">{item.label}</div>
                    <div className="text-caption text-text-secondary mt-1">{item.description}</div>
                  </div>
                ))}
              </div>

              {/* Profiles */}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                {socialLinks.map((link) => {
                  const Icon = socialIcons[link.icon] || ExternalLink
                  const ext = link.href.startsWith('http')
                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      target={ext ? '_blank' : undefined}
                      rel={ext ? 'noopener noreferrer' : undefined}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-caption font-medium text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
                    >
                      <Icon className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      <span>{link.label}</span>
                    </a>
                  )
                })}
                <a
                  href={youtube.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-caption font-medium text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
                >
                  <Youtube className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                  <span>YouTube · {youtube.name}</span>
                </a>
              </div>
            </div>
          )}

          {/* 02 RESEARCH OUTPOST */}
          {locationId === 'research' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-sans text-xl font-semibold text-text-primary">Deployed Projects & Labs</h3>
                  <p className="text-body-sm text-text-secondary">
                    Production systems, self-hosted security labs, and active research prototypes.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-surface border border-border" role="group" aria-label="Filter projects">
                  {([
                    { key: 'all', label: 'All' },
                    { key: 'live', label: 'Production' },
                    { key: 'lab', label: 'Labs' },
                    { key: 'wip', label: 'In Progress' },
                  ] as const).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setProjectFilter(f.key)}
                      className={`px-3 py-1 rounded-md text-caption font-mono transition-colors ${
                        projectFilter === f.key
                          ? 'bg-accent text-[#101915] font-semibold'
                          : 'text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {filteredProjects.map((project) => {
                  const isLiveSite = project.liveHref || (project.href && !project.href.includes('github.com'))
                  const hasGithub = project.githubHref || (project.href && project.href.includes('github.com'))
                  return (
                    <article
                      key={project.id}
                      className="flex flex-col rounded-xl bg-surface/85 border border-border overflow-hidden hover:border-accent/40 transition-colors"
                    >
                      {project.screenshot ? (
                        <div className="relative aspect-[16/9] border-b border-border bg-background">
                          <Image
                            src={project.screenshot}
                            alt={project.screenshotAlt || `${project.name} screenshot`}
                            fill
                            sizes="(max-width: 768px) 100vw, 480px"
                            className="object-cover object-top"
                          />
                        </div>
                      ) : 'diagram' in project && project.diagram ? (
                        <div className="relative aspect-[16/9] border-b border-border bg-[#101915]">
                          <Image
                            src={project.diagram}
                            alt={project.diagramAlt || `${project.name} architecture diagram`}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 480px"
                            className="object-contain"
                          />
                          <span className="absolute bottom-2 right-2 font-mono text-[10px] px-1.5 py-0.5 rounded bg-background/85 border border-border text-text-secondary">
                            ARCHITECTURE DIAGRAM
                          </span>
                        </div>
                      ) : null}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-caption text-accent">{project.id} · {project.kind}</span>
                          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-forest/70 border border-accent/25 text-accent uppercase">
                            {project.status === 'live' ? 'Production' : project.status === 'lab' ? 'Security Lab' : 'In Progress'}
                          </span>
                        </div>
                        <h4 className="font-sans text-lg font-semibold text-text-primary mb-1.5">{project.name}</h4>
                        <p className="text-body-sm text-text-secondary leading-relaxed mb-3 flex-1">{project.description}</p>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {project.tags.map((tag) => (
                            <span
                              key={tag}
                              className="font-mono text-[11px] px-2 py-0.5 rounded bg-background/70 border border-border text-text-secondary"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] text-text-secondary">{project.metric}</span>
                          <div className="flex items-center gap-2">
                            {isLiveSite && (
                              <a
                                href={project.liveHref || project.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent text-[#101915] text-caption font-semibold hover:bg-accent-muted transition-colors"
                              >
                                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Live Demo</span>
                              </a>
                            )}
                            {hasGithub && (
                              <a
                                href={project.githubHref || project.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-background/60 text-caption font-medium text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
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
                })}
              </div>

              {/* Ongoing Research Experiments */}
              <div className="pt-4 border-t border-border space-y-3">
                <h3 className="flex items-center gap-2 font-sans text-lg font-semibold text-text-primary">
                  <FlaskConical className="w-4 h-4 text-accent" aria-hidden="true" />
                  <span>Active Research & Prototypes</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {activeExperiments.map((exp) => (
                    <div key={exp.id} className="p-4 rounded-xl bg-surface/75 border border-border">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[11px] text-accent uppercase">{exp.area}</span>
                        <span className="font-mono text-[11px] text-text-secondary">{exp.status}</span>
                      </div>
                      {'diagram' in exp && exp.diagram && (
                        <div className="relative aspect-[16/9] mb-3 rounded-lg overflow-hidden border border-border bg-[#101915]">
                          <Image
                            src={exp.diagram}
                            alt={exp.diagramAlt || `${exp.title} architecture diagram`}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 640px"
                            className="object-contain"
                          />
                        </div>
                      )}
                      <h4 className="font-sans text-body font-semibold text-text-primary mb-1">{exp.title}</h4>
                      <p className="text-caption text-text-secondary leading-relaxed">{exp.description}</p>
                      {exp.href && (
                        <a
                          href={exp.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-2 text-caption font-mono text-accent hover:underline"
                        >
                          <span>{exp.linkLabel || 'Open repository'}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Publications */}
              <div className="pt-4 border-t border-border space-y-3">
                <h3 className="flex items-center gap-2 font-sans text-lg font-semibold text-text-primary">
                  <BookOpen className="w-4 h-4 text-accent" aria-hidden="true" />
                  <span>Writeups & Publications</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {publications.map((pub) => (
                    <div key={pub.title} className="p-3.5 rounded-xl bg-surface/75 border border-border">
                      <div className="font-mono text-[11px] text-text-secondary mb-1">
                        {pub.type} {pub.venue ? `· ${pub.venue}` : ''}
                      </div>
                      <div className="font-sans text-body-sm font-semibold text-text-primary">{pub.title}</div>
                      {pub.href && pub.href.startsWith('http') && (
                        <a
                          href={pub.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-1.5 text-caption font-mono text-accent hover:underline"
                        >
                          <span>{pub.linkLabel || 'Read'}</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 03 CYBER LAB */}
          {locationId === 'cyber-lab' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-sans text-xl font-semibold text-text-primary">Technical Arsenal</h3>
                <p className="text-body-sm text-text-secondary">
                  Verified technologies, offensive & defensive tools, infrastructure, and AI research tooling.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {cyberLabSkillGroups.map((group) => (
                  <div key={group.label} className="p-4 rounded-xl bg-surface/80 border border-border">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                      <h4 className="font-sans text-body font-semibold text-text-primary">{group.label}</h4>
                      <span className="font-mono text-caption text-accent">{group.items.length}</span>
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-background/75 border border-border text-caption text-text-secondary"
                        >
                          <SkillIcon name={item} className="w-3.5 h-3.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="eyebrow text-accent">Interactive Security Console</span>
                  <span className="font-mono text-[11px] text-text-secondary">type &apos;help&apos; or click quick commands</span>
                </div>
                <CyberTerminal />
              </div>
            </div>
          )}

          {/* 04 MEMORY ARCHIVE */}
          {locationId === 'memory-archive' && (
            <div className="space-y-6">
              {/* Experience */}
              {experience.map((exp) => (
                <div key={exp.id} className="p-5 rounded-xl bg-surface/85 border border-border space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-caption text-accent">{exp.period}</span>
                      <h3 className="font-sans text-xl font-semibold text-text-primary mt-0.5">{exp.title}</h3>
                      <p className="text-body-sm text-text-secondary">
                        {exp.organization} · {exp.location}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 rounded bg-forest border border-accent/30 text-accent">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      AUTHORIZED TESTING
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {exp.metrics.map((m) => (
                      <div key={m.label} className="p-2.5 rounded-lg bg-background/70 border border-border text-center">
                        <div className="font-mono text-lg font-semibold text-accent">{m.value}</div>
                        <div className="font-mono text-[11px] text-text-secondary uppercase">{m.label}</div>
                      </div>
                    ))}
                  </div>
                  <ul className="space-y-2">
                    {exp.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-body-sm text-text-secondary">
                        <ShieldCheck className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <VulnerabilityAdvisory />

              {/* Certifications */}
              <div>
                <h3 className="flex items-center gap-2 font-sans text-lg font-semibold text-text-primary mb-3">
                  <Award className="w-4 h-4 text-accent" aria-hidden="true" />
                  <span>Certifications</span>
                </h3>
                <div className="grid sm:grid-cols-2 gap-3">
                  {certifications.map((c) => (
                    <div key={c.name} className="p-4 rounded-xl bg-surface/80 border border-border">
                      <div className="font-sans text-body font-semibold text-text-primary">{c.name}</div>
                      <div className="text-caption text-text-secondary mt-0.5">{c.issuer}</div>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-text-secondary">{c.category}</span>
                        <span className="text-accent">{c.date || 'Verified'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Achievements & CTF */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2.5">
                  <h3 className="flex items-center gap-2 font-sans text-lg font-semibold text-text-primary">
                    <Trophy className="w-4 h-4 text-accent" aria-hidden="true" />
                    <span>Achievements & Leadership</span>
                  </h3>
                  {achievements.map((a) => (
                    <div key={a.title} className="p-3.5 rounded-xl bg-surface/80 border border-border">
                      <div className="font-sans text-body-sm font-semibold text-text-primary">{a.title}</div>
                      {a.organization && <div className="text-caption text-text-secondary">{a.organization}</div>}
                      {a.detail && <div className="text-caption text-text-secondary mt-1">{a.detail}</div>}
                      {a.href && (
                        <a
                          href={a.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 mt-1.5 text-caption font-mono text-accent hover:underline"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  ))}
                  {leadership.map((l) => (
                    <div key={l.role} className="p-3.5 rounded-xl bg-forest/35 border border-border">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-sans text-body-sm font-semibold text-text-primary">{l.role}</span>
                        <span className="font-mono text-[11px] text-accent">{l.period}</span>
                      </div>
                      <div className="text-caption text-text-secondary mt-0.5">{l.organization}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h3 className="flex items-center gap-2 font-sans text-lg font-semibold text-text-primary">
                    <GraduationCap className="w-4 h-4 text-accent" aria-hidden="true" />
                    <span>Education</span>
                  </h3>
                  {education.map((ed) => (
                    <div key={ed.institution} className="p-3.5 rounded-xl bg-surface/80 border border-border">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-sans text-body-sm font-semibold text-text-primary">{ed.institution}</span>
                        <span className="font-mono text-[11px] text-accent">{ed.detail}</span>
                      </div>
                      <div className="text-caption text-text-secondary mt-0.5">{ed.degree}</div>
                      <div className="font-mono text-[11px] text-text-secondary mt-1">
                        {ed.period} · {ed.location}
                      </div>
                    </div>
                  ))}

                  <div className="pt-2">
                    <h4 className="flex items-center gap-2 font-sans text-body font-semibold text-text-primary mb-2">
                      <Flag className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>CTF Platforms & Hackathons</span>
                    </h4>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {ctfPlatforms.map((p) => (
                        <a
                          key={p.name}
                          href={p.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-lg bg-surface/80 border border-border hover:border-accent/40 transition-colors"
                        >
                          <div className="font-sans text-caption font-semibold text-text-primary">{p.name}</div>
                          <div className="font-mono text-[11px] text-accent truncate">{p.handle}</div>
                        </a>
                      ))}
                    </div>
                    {hackathons.length === 0 && (
                      <p className="text-[11px] font-mono text-text-secondary p-2.5 rounded-lg bg-surface/60 border border-border">
                        CTF wargames & labs listed above; no additional external hackathon entries recorded yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Creative / Beyond */}
              <div className="p-4 rounded-xl bg-forest/30 border border-border flex items-start gap-3">
                <Feather className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="font-sans text-body font-semibold text-text-primary">
                    Creative Endeavors — Author of &quot;Twin Protocol&quot;
                  </div>
                  <p className="text-caption text-text-secondary mt-1 leading-relaxed">{aboutMe}</p>
                </div>
              </div>
            </div>
          )}

          {/* 05 COMMUNICATION TOWER */}
          {locationId === 'comms-tower' && (
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 space-y-4">
                <div>
                  <h3 className="font-sans text-2xl font-semibold text-text-primary">
                    Establish Direct Signal
                  </h3>
                  <p className="text-body-sm text-text-secondary mt-1 leading-relaxed">
                    Open to security internships, vulnerability research, penetration testing engagements, and software engineering roles.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-surface/80 border border-border space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-caption text-text-secondary">PRIMARY EMAIL</span>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-background/70 text-caption font-mono text-accent hover:border-accent/50 transition-colors"
                    >
                      {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="block font-mono text-body-sm text-accent hover:underline break-all"
                  >
                    {personalInfo.email}
                  </a>
                  <div className="flex items-center gap-2 text-caption font-mono text-text-secondary pt-2 border-t border-border">
                    <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                    <span>{personalInfo.location}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-[#101915] font-semibold text-body-sm hover:bg-accent-muted transition-colors"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Open Mail Client</span>
                  </a>
                  <a
                    href={personalInfo.resume}
                    download
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-surface text-text-primary font-semibold text-body-sm hover:border-accent/40 hover:text-accent transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Resume</span>
                  </a>
                </div>

                <div className="space-y-2 pt-2">
                  <span className="eyebrow block">Verified Channels</span>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {socialLinks
                      .filter((l) => l.href.startsWith('http'))
                      .map((link) => {
                        const Icon = socialIcons[link.icon] || ExternalLink
                        return (
                          <a
                            key={link.label}
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border bg-surface/75 text-body-sm text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
                          >
                            <Icon className="w-4 h-4 text-accent" aria-hidden="true" />
                            <span>{link.label}</span>
                            <ExternalLink className="w-3.5 h-3.5 ml-auto" aria-hidden="true" />
                          </a>
                        )
                      })}
                    <a
                      href={youtube.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border bg-surface/75 text-body-sm text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
                    >
                      <Youtube className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>YouTube · {youtube.name}</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-auto" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <form
                  onSubmit={handleComposeMailto}
                  className="p-5 rounded-xl bg-surface/80 border border-border space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-sans text-body-lg font-semibold text-text-primary">
                      Transmit Message
                    </h4>
                    <span className="font-mono text-[11px] text-accent">MAILTO UPLINK</span>
                  </div>
                  <div>
                    <label htmlFor="comm-name" className="block font-mono text-caption text-text-secondary mb-1">
                      Your Name
                    </label>
                    <input
                      id="comm-name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent"
                    />
                  </div>
                  <div>
                    <label htmlFor="comm-subject" className="block font-mono text-caption text-text-secondary mb-1">
                      Subject
                    </label>
                    <input
                      id="comm-subject"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Security Research / Internship Opportunity"
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent"
                    />
                  </div>
                  <div>
                    <label htmlFor="comm-message" className="block font-mono text-caption text-text-secondary mb-1">
                      Message
                    </label>
                    <textarea
                      id="comm-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Write your message here..."
                      className="w-full px-3 py-2 rounded-lg bg-background border border-border text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent resize-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent text-[#101915] font-semibold text-body-sm hover:bg-accent-muted transition-colors"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Send via Mail Client</span>
                    </button>
                    <button
                      type="button"
                      onClick={copyComposedMessage}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border bg-background text-body-sm text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
                    >
                      {copiedMsg ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedMsg ? 'Message Copied' : 'Copy Text'}</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

