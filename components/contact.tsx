'use client'

import { useState } from 'react'
import { personalInfo, socialLinks, youtube } from '@/lib/data'
import { SocialLink } from '@/lib/types'
import { SectionHeading } from './section-heading'
import { Reveal } from './reveal'
import { Mail, Download, Copy, Check, ArrowRight, Github, Linkedin, PenTool, Terminal, Award, Youtube, ExternalLink } from 'lucide-react'

const socialIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  github: Github,
  linkedin: Linkedin,
  mail: Mail,
  pen: PenTool,
  terminal: Terminal,
  award: Award,
}

export function Contact() {
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable; mailto still works */
    }
  }

  const externalSocials = socialLinks.filter((l) => l.href.startsWith('http'))

  return (
    <section id="contact" className="py-section scroll-mt-20 bg-surface/40 border-t border-border" aria-labelledby="contact-heading">
      <div className="max-w-7xl mx-auto px-container">
        <SectionHeading
          id="contact-heading"
          number="// 10"
          title="Contact"
          subtitle="Open to security internships, vulnerability research, security engineering, and collaboration."
        />

        <Reveal>
          <div className="rounded-2xl bg-surface border border-border p-6 sm:p-8 md:p-10">
            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7">
                <h3 className="font-sans text-2xl sm:text-3xl font-semibold text-text-primary tracking-tight text-balance mb-3">
                  Let&apos;s work on something secure.
                </h3>
                <p className="text-body-lg text-text-secondary leading-relaxed mb-6 max-w-xl">
                  Reach out directly via email or connect across my professional profiles. Resume available for download.
                </p>

                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <a
                    href={`mailto:${personalInfo.email}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-accent text-background font-semibold hover:bg-accent-muted transition-colors"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Email me</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href={personalInfo.resume}
                    download
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-surface-elevated border border-border text-text-primary font-semibold hover:border-accent/50 hover:text-accent transition-colors"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download resume</span>
                  </a>
                </div>

                <button
                  onClick={copyEmail}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated border border-border hover:border-accent/40 text-text-primary text-body-sm transition-all"
                  aria-label="Copy email address"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span className="text-accent font-semibold">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-text-muted" aria-hidden="true" />
                      <span className="font-mono text-caption">{personalInfo.email}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="lg:col-span-5">
                <span className="eyebrow block mb-3">Professional profiles</span>
                <ul className="space-y-2">
                  <li>
                    <a
                      href={`mailto:${personalInfo.email}`}
                      className="flex items-center gap-3 p-3 rounded-lg border border-border bg-surface-elevated text-body-sm text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
                    >
                      <Mail className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>Email</span>
                      <span className="ml-auto font-mono text-caption text-text-muted truncate max-w-[12rem]">{personalInfo.email}</span>
                    </a>
                  </li>
                  {externalSocials.map((link: SocialLink) => {
                    const Icon = socialIcons[link.icon] || ExternalLink
                    return (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 p-3 rounded-lg border border-border bg-surface-elevated text-body-sm text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
                        >
                          <Icon className="w-4 h-4 text-accent" aria-hidden="true" />
                          <span>{link.label}</span>
                          <ExternalLink className="w-3.5 h-3.5 ml-auto text-text-muted" aria-hidden="true" />
                        </a>
                      </li>
                    )
                  })}
                  <li>
                    <a
                      href={youtube.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg border border-border bg-surface-elevated text-body-sm text-text-secondary hover:text-accent hover:border-accent/40 transition-all"
                    >
                      <Youtube className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>YouTube · {youtube.name}</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-auto text-text-muted" aria-hidden="true" />
                    </a>
                  </li>
                </ul>
                <p className="mt-3 text-caption font-mono text-text-muted">{personalInfo.location}</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
