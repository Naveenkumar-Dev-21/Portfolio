import { heroStats } from '@/lib/data'
import { HeroStat } from '@/lib/types'

/** Compact achievement indicators. No arbitrary percentages; only existing figures. */
export function Metrics({ className = '' }: { className?: string }) {
  return (
    <dl className={`grid grid-cols-2 sm:grid-cols-4 gap-px rounded-xl border border-border bg-border overflow-hidden ${className}`}>
      {heroStats.map((stat: HeroStat, index: number) => (
        <div key={index} className="bg-surface-elevated px-4 py-3.5">
          <dt className="font-mono text-xl sm:text-2xl font-semibold text-text-primary tracking-tight">{stat.value}</dt>
          <dd className="mt-1">
            <span className="block text-caption font-medium text-text-primary leading-tight">{stat.label}</span>
            {stat.sublabel && <span className="block text-caption text-text-muted leading-tight mt-0.5">{stat.sublabel}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
