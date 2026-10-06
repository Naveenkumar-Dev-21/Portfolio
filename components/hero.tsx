import { personalInfo, securityProfile, securityMetrics } from '@/lib/data'
import { SecurityProfileItem, SecurityMetric } from '@/lib/types'
import { Lock, Search, Radar, Activity, ArrowDown, FileText, Mail, ShieldCheck, Terminal as TerminalIcon, Sparkles } from 'lucide-react'
import Image from 'next/image'
import { Typewriter } from '@/components/typewriter'

const securityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  lock: Lock,
  search: Search,
  radar: Radar,
  activity: Activity,
}

export function Hero() {
  return (
    <section className="relative min-h-[92vh] flex items-center pt-16 pb-16 overflow-hidden bg-grid-cyber">
      {/* Background glow gradients */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[450px] bg-accent/10 blur-[130px] rounded-full pointer-events-none -z-10" 
        aria-hidden="true" 
      />
      <div 
        className="absolute bottom-0 right-10 w-[350px] h-[350px] bg-accent/5 blur-[100px] rounded-full pointer-events-none -z-10" 
        aria-hidden="true" 
      />

      <div className="relative max-w-7xl mx-auto px-container w-full grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
        {/* Left Column: Intro & Headline */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-surface-elevated/80 border border-border text-caption font-mono text-accent w-fit mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
            <span className="tracking-wider uppercase font-semibold">{personalInfo.availability}</span>
          </div>

          <h1 className="font-sans text-hero font-extrabold text-text-primary tracking-tight">
            Naveenkumar <br />
            <span className="text-text-secondary font-semibold">Varatharajan</span>
          </h1>

          {/* Terminal-styled specialization prompt */}
          <div className="mt-5 flex items-center gap-2.5 text-body sm:text-body-lg bg-surface/90 border border-border/80 px-4 py-2.5 rounded-lg w-fit shadow-sm cyber-brackets">
            <TerminalIcon className="w-4 h-4 text-accent flex-shrink-0" aria-hidden="true" />
            <span className="font-mono text-caption sm:text-body-sm text-text-muted">specialization:~$</span>
            <Typewriter />
          </div>

          <p className="mt-6 text-body-lg text-text-secondary max-w-2xl leading-relaxed">
            {personalInfo.bio}
          </p>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#terminal"
              className="inline-flex items-center gap-2 px-6 py-3 font-sans text-body-sm font-bold text-zinc-950 bg-accent hover:bg-accent/90 rounded-xl transition-all duration-200 shadow-[0_0_20px_rgba(74,222,128,0.3)] hover:shadow-[0_0_25px_rgba(74,222,128,0.5)]"
            >
              <TerminalIcon className="w-4 h-4" />
              <span>Launch Terminal HUD</span>
            </a>

            <a
              href="#projects"
              className="inline-flex items-center gap-2 px-5 py-3 font-sans text-body-sm font-semibold text-text-primary bg-surface border border-border hover:border-accent/40 rounded-xl transition-all duration-200 shadow-sm"
            >
              <span>Explore Projects</span>
              <ArrowDown className="w-4 h-4 text-accent" />
            </a>

            <a
              href={personalInfo.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-3 font-sans text-body-sm font-medium text-text-secondary hover:text-text-primary bg-surface/60 border border-border/70 hover:border-text-muted rounded-xl transition-all duration-200"
            >
              <FileText className="w-4 h-4 text-accent" />
              <span>Download CV</span>
            </a>
          </div>

          {/* Quick status chips */}
          <div className="mt-8 pt-6 border-t border-border/60 flex flex-wrap items-center gap-x-4 gap-y-1 text-caption font-mono text-text-muted">
            <span className="flex items-center gap-1.5 text-text-secondary font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-accent" />
              Kongu Engineering College
            </span>
            <span>·</span>
            <span>Erode, Tamil Nadu</span>
            <span>·</span>
            <span className="text-accent font-semibold">B.Tech IT (2023–2027)</span>
          </div>
        </div>

        {/* Right Column: Unified Cyber Profile HUD Card */}
        <div className="lg:col-span-5 w-full flex justify-center lg:justify-end">
          <div className="w-full max-w-md hud-card cyber-brackets p-6 shadow-2xl relative overflow-hidden">
            {/* Top Card Bar */}
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-border/80 text-caption font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                <span className="ml-2 text-text-muted">sec_profile.json</span>
              </div>
              <span className="inline-flex items-center gap-1 text-accent font-semibold shadow-[0_0_10px_rgba(74,222,128,0.2)]">
                <ShieldCheck className="w-3.5 h-3.5" />
                AUTHORIZED
              </span>
            </div>

            {/* Profile Avatar + Identity Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="relative w-20 h-20 rounded-xl overflow-hidden border-2 border-accent/50 bg-surface-elevated flex-shrink-0 shadow-[0_0_15px_rgba(74,222,128,0.2)]">
                <Image
                  src={personalInfo.avatar}
                  alt={`${personalInfo.name} - Profile Portrait`}
                  fill
                  className="object-cover"
                  priority
                  sizes="80px"
                />
              </div>
              <div className="min-w-0">
                <h2 className="font-sans text-heading-3 font-bold text-text-primary truncate">
                  {personalInfo.name}
                </h2>
                <p className="text-body-sm text-accent font-medium mt-0.5">
                  Penetration Tester & Researcher
                </p>
                <p className="text-caption text-text-muted mt-1 font-mono">
                  IT Penetration Testing Team @ KEC
                </p>
              </div>
            </div>

            {/* Security Profile Focus Chips */}
            <div className="space-y-2 mb-6">
              <div className="text-caption font-mono text-text-muted uppercase tracking-wider mb-2">
                Operational Capabilities
              </div>
              <div className="grid grid-cols-2 gap-2">
                {securityProfile.map((item: SecurityProfileItem, index: number) => {
                  const Icon = securityIcons[item.icon] || Lock
                  return (
                    <div
                      key={index}
                      className="flex items-center gap-2 p-2 rounded-lg bg-surface-elevated/70 border border-border/60 hover:border-accent/40 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-md bg-accent/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      </div>
                      <span className="text-caption font-medium text-text-secondary truncate">
                        {item.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Security Metrics Strip */}
            <div className="border-t border-border/80 pt-4 bg-surface-elevated/50 -mx-6 -mb-6 p-6 rounded-b-xl">
              <div className="grid grid-cols-3 gap-2 text-center">
                {securityMetrics.map((metric: SecurityMetric, index: number) => (
                  <div key={index} className="p-2 rounded-lg bg-surface border border-border/50">
                    <div className="font-sans text-heading-2 font-extrabold text-accent text-glow">
                      {metric.value}
                    </div>
                    <div className="text-caption font-mono text-text-muted uppercase tracking-wider text-[11px] mt-0.5">
                      {metric.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}