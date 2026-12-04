import { SectionHeadingProps } from '@/lib/types'

export function SectionHeading({ number, title, subtitle, badge, id }: SectionHeadingProps) {
  return (
    <header className="mb-10 md:mb-12">
      <div className="flex items-center gap-3 mb-3">
        {number && <span className="eyebrow text-accent">{number}</span>}
        {number && <span className="h-px w-8 bg-border" aria-hidden="true" />}
        {badge && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-caption font-mono text-text-muted bg-surface border border-border">
            {badge}
          </span>
        )}
      </div>
      <h2 id={id} className="font-sans text-heading-1 font-semibold text-text-primary tracking-tight text-balance">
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
