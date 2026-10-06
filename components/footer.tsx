'use client'

import { useState } from 'react'
import { personalInfo, socialLinks, youtube, navItems } from '@/lib/data'
import { SocialLink, NavItem } from '@/lib/types'
import { Github, Linkedin, Mail, PenTool, Terminal, Award, Youtube, ExternalLink, Copy, Check, ArrowUp, ArrowRight } from 'lucide-react'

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
  const [copied, setCopied] = useState(false)

  const copyEmail = () => {
    navigator.clipboard.writeText(personalInfo.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer id="contact" className="bg-surface border-t border-border mt-20" role="contentinfo">
      {/* Contact CTA Banner */}
      <div className="max-w-7xl mx-auto px-container pt-16 pb-12">
        <div className="relative rounded-2xl bg-surface-elevated border border-border p-8 md:p-12 overflow-hidden mb-16 shadow-sm">
          <div className="absolute top-0 right-0 w-80 h-80 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/30 text-caption font-mono text-accent mb-4">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              LET'S COLLABORATE
            </span>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-extrabold text-text-primary tracking-tight mb-4">
              Interested in security assessments, internships, or collaboration?
            </h2>
            <p className="text-body-lg text-text-secondary mb-8 leading-relaxed">
              I am actively seeking offensive security internships, vulnerability research opportunities, 
              and technical projects. Feel free to reach out directly via email or connect across my security profiles.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${personalInfo.email}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-white dark:text-zinc-950 font-bold hover:bg-accent/90 transition-all shadow-md"
              >
                <Mail className="w-4 h-4" />
                <span>Send Direct Email</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </a>

              <button
                onClick={copyEmail}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface border border-border hover:border-accent/40 text-text-primary font-medium text-body-sm transition-all"
                aria-label="Copy email address"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-accent" />
                    <span className="text-accent font-semibold">Email Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-text-muted" />
                    <span>Copy: {personalInfo.email}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Footer Navigation & Profiles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-border">
          {/* Col 1: Bio */}
          <div className="md:col-span-5 space-y-4">
            <div className="font-mono text-xl font-bold text-text-primary">
              Naveenkumar<span className="text-accent">.</span>dev
            </div>
            <p className="text-body-sm text-text-secondary leading-relaxed max-w-sm">
              Information Technology undergraduate at Kongu Engineering College. 
              Penetration tester, vulnerability researcher, and software engineer focused on building resilient systems.
            </p>
            <div className="text-caption font-mono text-text-muted">
              Erode, Tamil Nadu, India · UTC+5:30
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-body-sm font-bold text-text-primary uppercase tracking-wider">
              Navigation
            </h3>
            <ul className="space-y-2">
              {navItems.map((item: NavItem) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="text-body-sm text-text-secondary hover:text-accent transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Social & Security Profiles */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="font-sans text-body-sm font-bold text-text-primary uppercase tracking-wider">
              Security & Social Profiles
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {socialLinks.map((link: SocialLink) => {
                const Icon = socialIcons[link.icon] || ExternalLink
                return (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-2 rounded-lg bg-surface-elevated/60 border border-border/70 hover:border-accent/40 text-body-sm text-text-secondary hover:text-text-primary transition-all"
                  >
                    <Icon className="w-4 h-4 text-accent" />
                    <span>{link.label}</span>
                  </a>
                )
              })}
            </div>

            {/* YouTube Channel Feature */}
            <div className="mt-4 pt-4 border-t border-border/70">
              <a
                href={youtube.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 rounded-xl bg-red-500/5 border border-red-500/20 hover:border-red-500/40 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                  <Youtube className="w-5 h-5 text-red-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-sans text-body-sm font-bold text-text-primary group-hover:text-red-500 transition-colors">
                    {youtube.name} on YouTube
                  </div>
                  <div className="text-caption text-text-muted truncate">
                    {youtube.tagline}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-red-500 transition-colors" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Credits & Back to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-body-sm text-text-muted">
          <div>
            © {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
          </div>

          <div className="flex items-center gap-6">
            <span className="font-mono text-caption">
              Built with Next.js 16 · Tailwind CSS · TypeScript
            </span>

            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 p-2 rounded-lg bg-surface-elevated border border-border hover:border-accent/40 text-text-primary transition-colors text-caption font-mono"
              aria-label="Back to top"
            >
              <ArrowUp className="w-3.5 h-3.5 text-accent" />
              <span>TOP</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}