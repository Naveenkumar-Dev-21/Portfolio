import { personalInfo, socialLinks, youtube } from '@/lib/data'
import { SocialLink } from '@/lib/types'
import { ArrowRight, Download, Github, Linkedin, Mail, PenTool, Terminal, Award, Youtube, ExternalLink } from 'lucide-react'
import Image from 'next/image'
import { Metrics } from '@/components/metrics'

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  pen: PenTool,
  terminal: Terminal,
  award: Award,
}

export function Hero() {
  return (
    <section id="top" className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden" aria-labelledby="hero-heading">
      <div className="relative max-w-7xl mx-auto px-container w-full grid lg:grid-cols-12 gap-10 lg:gap-16 items-center">
        {/* Left column */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 w-fit mb-6 px-3 py-1.5 rounded-full bg-surface border border-border">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="eyebrow">{personalInfo.alias}</span>
            <span className="text-border" aria-hidden="true">·</span>
            <span className="eyebrow">{personalInfo.availability}</span>
          </div>

          <h1 id="hero-heading" className="font-sans text-hero font-semibold text-text-primary tracking-tight text-balance">
            {personalInfo.name}
          </h1>

          <p className="mt-4 font-mono text-body-sm sm:text-body text-accent">{personalInfo.designation}</p>

          <p className="mt-6 text-body-lg text-text-secondary max-w-xl leading-relaxed">{personalInfo.shortBio}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-accent text-background text-body-sm font-semibold hover:bg-accent-muted transition-colors"
            >
              <span>View My Work</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={personalInfo.resume}
              download
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-surface border border-border text-text-primary text-body-sm font-semibold hover:border-accent/50 hover:text-accent transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>

          {/* Social links */}
          <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Professional profiles">
            {socialLinks.map((link: SocialLink) => {
              const Icon = socialIcons[link.icon] || ExternalLink
              const external = link.href.startsWith('http')
              return (
                <a
                  key={link.label}
                  href={link.href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-caption font-medium text-text-secondary hover:text-accent hover:border-accent/50 transition-colors"
                  aria-label={link.label}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{link.label}</span>
                </a>
              )
            })}
            <a
              href={youtube.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface text-caption font-medium text-text-secondary hover:text-accent hover:border-accent/50 transition-colors"
              aria-label={`${youtube.name} on YouTube`}
            >
              <Youtube className="w-3.5 h-3.5" aria-hidden="true" />
              <span>YouTube</span>
            </a>
          </div>

          {/* Compact achievement indicators */}
          <Metrics className="mt-10" />

          <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption font-mono text-text-muted">
            <span>{personalInfo.location}</span>
            <span className="text-border" aria-hidden="true">·</span>
            <span>Kongu Engineering College</span>
            <span className="text-border" aria-hidden="true">·</span>
            <span>B.Tech IT (2023–2027)</span>
          </p>
        </div>

        {/* Right column: professional portrait */}
        <div className="lg:col-span-5 w-full flex justify-center lg:justify-end">
          <div className="relative w-full max-w-sm">
            <div className="relative aspect-square w-full rounded-2xl border border-border bg-surface-elevated overflow-hidden">
              <Image
                src={personalInfo.avatar}
                alt={`${personalInfo.name}, ${personalInfo.designation}`}
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 384px"
                className="object-cover"
              />
            </div>
            {/* subtle frame accent */}
            <div className="pointer-events-none absolute -inset-px rounded-2xl border border-accent/10" aria-hidden="true" />
            <div className="absolute -bottom-4 -right-4 hidden sm:flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 shadow-card">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span className="font-mono text-caption text-text-secondary">{personalInfo.alias}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
