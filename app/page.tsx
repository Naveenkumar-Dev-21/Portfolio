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

export default function Home() {
  return (
    <>
      <Hero />

      {/* Slim interactive security console (existing component, preserved) */}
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
    </>
  )
}
