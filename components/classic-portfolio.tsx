'use client'

import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { CustomCursor } from '@/components/custom-cursor'
import { Hero } from '@/components/hero'
import { CyberTerminal } from '@/components/cyber-terminal'
import { About } from '@/components/about'
import { Experience } from '@/components/experience'
import { Projects } from '@/components/projects'
import { Research } from '@/components/research'
import { Skills } from '@/components/skills'
import { Training } from '@/components/training'
import { Certifications } from '@/components/certifications'
import { Education } from '@/components/education'
import { Beyond } from '@/components/beyond'
import { Contact } from '@/components/contact'

interface ClassicPortfolioProps {
  onSwitchTo3D?: () => void
  webglSupported: boolean
  webglUnavailableNotice?: boolean
}

export function ClassicPortfolio({
  onSwitchTo3D,
  webglSupported,
  webglUnavailableNotice = false,
}: ClassicPortfolioProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary">
      <Navbar onSwitchTo3D={onSwitchTo3D} webglSupported={webglSupported} />

      <main className="flex-1 pt-16" id="main-content">
        {webglUnavailableNotice && (
          <div className="max-w-7xl mx-auto px-container pt-4">
            <div className="p-3 rounded-lg bg-surface border border-border text-caption font-mono text-text-secondary">
              WebGL rendering is unavailable on this device or browser — displaying Classic Portfolio view.
            </div>
          </div>
        )}

        <Hero />

        <section id="terminal" className="py-10 border-y border-border bg-surface/30 scroll-mt-20" aria-labelledby="terminal-heading">
          <div className="max-w-5xl mx-auto px-container">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="terminal-heading" className="eyebrow text-accent">Interactive security console</h2>
              <span className="font-mono text-caption text-text-muted hidden sm:inline">type &apos;help&apos; or click quick commands</span>
            </div>
            <CyberTerminal />
          </div>
        </section>

        <About />
        <Experience />
        <Projects />
        <Research />
        <Skills />
        <Training />
        <Certifications />
        <Education />
        <Beyond />
        <Contact />
      </main>

      <Footer />
      <CustomCursor />
    </div>
  )
}

