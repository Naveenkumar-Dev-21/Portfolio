import { personalInfo, socialLinks, youtube, navItems, siteConfig } from '@/lib/data'
import { SocialLink, NavItem } from '@/lib/types'
import { Github, Linkedin, Mail, PenTool, Terminal, Award, Youtube, ExternalLink, ArrowUpRight, ArrowUp } from 'lucide-react'

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  pen: PenTool,
  terminal: Terminal,
  award: Award,
  youtube: Youtube,
}

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border mt-16" role="contentinfo">
      <div className="max-w-7xl mx-auto px-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-border">
          <div className="md:col-span-5 space-y-3">
            <div className="font-mono text-lg font-semibold text-text-primary tracking-tight">{siteConfig.name}</div>
            <p className="text-body-sm text-text-secondary leading-relaxed max-w-sm">
              {personalInfo.name} — security researcher, penetration tester, and software engineer. Authorized testing,
              vulnerability research, security monitoring, and dependable engineering.
            </p>
            <p className="text-caption font-mono text-text-muted">{personalInfo.location}</p>
          </div>

          <nav className="md:col-span-3" aria-label="Footer navigation">
            <h3 className="font-sans text-body-sm font-semibold text-text-primary uppercase tracking-wider mb-3">Navigation</h3>
            <ul className="space-y-2">
              {navItems.map((item: NavItem) => (
                <li key={item.label}>
                  <a href={item.href} className="text-body-sm text-text-secondary hover:text-accent transition-colors">{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-body-sm font-semibold text-text-primary uppercase tracking-wider">Profiles & contact</h3>
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${personalInfo.email}`}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface-elevated text-caption text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
              >
                <Mail className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>Email</span>
              </a>
              {socialLinks.filter((l) => l.href.startsWith('http')).map((link: SocialLink) => {
                const Icon = socialIcons[link.icon] || ExternalLink
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface-elevated text-caption text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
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
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-surface-elevated text-caption text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
              >
                <Youtube className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span>YouTube</span>
              </a>
            </div>
            <a
              href={personalInfo.resume}
              download
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border text-caption text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
            >
              <ArrowUpRight className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span>Download resume (PDF)</span>
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-body-sm text-text-muted">
          <div>© {new Date().getFullYear()} {personalInfo.name} · {siteConfig.name}. All rights reserved.</div>
          <a href="#top" className="inline-flex items-center gap-1.5 text-caption font-mono text-text-secondary hover:text-accent transition-colors">
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to top</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
