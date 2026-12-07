'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowRight, FastForward, FileText } from 'lucide-react'
import { personalInfo } from '@/lib/data'

interface IntroSequenceProps {
  progress: number
  onStartExploration: () => void
  onSkip: () => void
  onSwitchToClassic: () => void
}

export function IntroSequence({
  progress,
  onStartExploration,
  onSkip,
  onSwitchToClassic,
}: IntroSequenceProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const landed = progress >= 0.92

  useEffect(() => {
    if (!cardRef.current) return
    const ctx = gsap.context(() => {
      gsap.from('.intro-stagger', {
        y: 16,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
      })
    }, cardRef)
    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={cardRef}
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-4 sm:p-8"
      role="region"
      aria-label="Introduction sequence"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3 pointer-events-auto">
        <div className="intro-stagger inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg hud-glass font-mono text-caption text-accent">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" aria-hidden="true" />
          <span>FORESTRANGER // THE LOST SIGNAL</span>
        </div>

        <div className="intro-stagger flex items-center gap-2">
          <button
            type="button"
            onClick={onSwitchToClassic}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hud-glass text-caption font-mono text-text-secondary hover:text-text-primary hover:border-accent/40 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span>Classic Portfolio</span>
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hud-glass text-caption font-mono text-accent hover:bg-accent hover:text-[#101915] transition-colors"
          >
            <span>Skip Intro</span>
            <FastForward className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Bottom Arrival Card */}
      <div className="max-w-xl w-full mx-auto md:mx-0 pointer-events-auto">
        <div className="p-5 sm:p-6 rounded-xl hud-glass-strong space-y-4">
          <div className="intro-stagger flex items-center justify-between gap-2 font-mono text-[11px] text-accent">
            <span>{landed ? 'TOUCHDOWN CONFIRMED · LANDING ZONE 01' : 'APPROACHING FOREST SECTOR · RANGER-01'}</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>

          <div className="w-full h-1 rounded-full bg-forest overflow-hidden">
            <div
              className="h-full bg-accent transition-all duration-150"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <div className="intro-stagger space-y-1.5">
            <h1 className="font-sans text-2xl sm:text-3xl font-semibold text-text-primary tracking-tight">
              {personalInfo.name}
            </h1>
            <p className="font-mono text-body-sm text-accent">{personalInfo.designation}</p>
            <p className="text-body-sm text-text-secondary leading-relaxed">
              {personalInfo.shortBio}
            </p>
          </div>

          <div className="intro-stagger flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartExploration}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-[#101915] font-semibold text-body-sm hover:bg-accent-muted transition-colors"
            >
              <span>START EXPLORATION</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-caption text-text-secondary">
              Fly RANGER-01 to discover 5 stations
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

