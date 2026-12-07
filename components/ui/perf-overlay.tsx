'use client'

import { useEffect, useState } from 'react'
import type { PerfStats } from '@/components/world/forest-scene'

interface PerfOverlayProps {
  perfRef: React.MutableRefObject<PerfStats>
  quality: 'high' | 'medium' | 'low'
}

/** Optional benchmarking readout (toggle in MENU) for comparing quality tiers across devices. */
export function PerfOverlay({ perfRef, quality }: PerfOverlayProps) {
  const [stats, setStats] = useState<PerfStats>({ fps: 0, frameMs: 0, drawCalls: 0, triangles: 0 })

  useEffect(() => {
    const id = window.setInterval(() => setStats({ ...perfRef.current }), 500)
    return () => window.clearInterval(id)
  }, [perfRef])

  const fpsColor = stats.fps >= 50 ? 'text-accent' : stats.fps >= 30 ? 'text-[#D6A66B]' : 'text-[#E05252]'

  return (
    <div
      className="fixed top-[104px] lg:top-[64px] left-3 sm:left-4 z-20 px-3 py-2 rounded-lg hud-glass font-mono text-[11px] pointer-events-none tabular-nums"
      aria-live="off"
    >
      <div className="flex items-baseline gap-1.5">
        <span className={`text-base font-semibold leading-none ${fpsColor}`}>{Math.round(stats.fps)}</span>
        <span className="text-text-secondary">FPS</span>
        <span className="text-text-muted ml-1">{stats.frameMs.toFixed(1)} ms</span>
      </div>
      <div className="mt-1 text-[10px] text-text-secondary space-x-2">
        <span>{quality.toUpperCase()}</span>
        <span>{stats.drawCalls} DC</span>
        <span>{(stats.triangles / 1000).toFixed(0)}K TRI</span>
      </div>
    </div>
  )
}
