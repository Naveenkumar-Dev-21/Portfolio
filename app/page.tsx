import { Hero } from '@/components/hero'
import { CyberTerminal } from '@/components/cyber-terminal'
import { Metrics } from '@/components/metrics'
import { About } from '@/components/about'
import { Experience } from '@/components/experience'
import { Projects } from '@/components/projects'
import { Skills } from '@/components/skills'
import { Training } from '@/components/training'
import { Interests } from '@/components/interests'
import { Certifications } from '@/components/certifications'
import { Education } from '@/components/education'
import { Beyond } from '@/components/beyond'

export default function Home() {
  return (
    <>
      <Hero />
      <section id="terminal" className="py-6 bg-surface/30 border-y border-border/70 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-container">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="font-mono text-caption text-accent font-semibold tracking-wider uppercase">
                INTERACTIVE SEC_OPS TERMINAL
              </span>
            </div>
            <span className="font-mono text-[11px] text-text-muted hidden sm:inline">
              CLICK CHIPS OR TYPE COMMANDS (E.G. 'HELP', 'VULNS', 'NMAP')
            </span>
          </div>
          <CyberTerminal />
        </div>
      </section>
      <Metrics />
      <About />
      <Experience />
      <Projects />
      <Skills />
      <Training />
      <Interests />
      <Certifications />
      <Education />
      <Beyond />
    </>
  )
}