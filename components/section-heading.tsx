'use client'

import { SectionHeadingProps } from '@/lib/types'

export function SectionHeading({ number, title, subtitle, badge }: SectionHeadingProps) {
  return (
    <header className="mb-10 md:mb-14">
      <div className="flex items-center gap-2 mb-3">
        {number && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-mono font-medium bg-accent/10 text-accent border border-accent/25 tracking-wide">
            {number}
          </span>
        )}
        {badge && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-caption font-mono text-text-muted bg-surface border border-border">
            {badge}
          </span>
        )}
      </div>
      <h2 className="font-sans text-heading-1 font-bold text-text-primary tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-body-lg text-text-secondary max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </header>
  )
}