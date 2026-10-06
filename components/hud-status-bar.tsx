'use client'

import { ShieldAlert, Terminal, Activity, Wifi, Radio } from 'lucide-react'

export function HudStatusBar() {
  return (
    <div className="w-full bg-surface-elevated/80 border-b border-border/80 font-mono text-[11px] sm:text-caption text-text-muted select-none backdrop-blur-sm relative z-40 overflow-hidden">
      <div className="max-w-7xl mx-auto px-container py-1.5 flex flex-wrap items-center justify-between gap-y-1 gap-x-4">
        {/* Left Side: System Status */}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-accent font-semibold tracking-wider uppercase">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
            </span>
            SOC_NODE://ACTIVE
          </span>
          <span className="text-border">|</span>
          <span className="hidden sm:inline-flex items-center gap-1 text-text-secondary">
            <Radio className="w-3 h-3 text-accent animate-pulse" />
            THREAT_INTEL: REALTIME
          </span>
        </div>

        {/* Center: Key Vuln Metrics */}
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-red-400 font-medium">
            <ShieldAlert className="w-3 h-3" />
            PEAK_CVSS: 9.8 CRITICAL
          </span>
          <span className="text-border">|</span>
          <span className="text-text-secondary">
            REMEDIATION: <strong className="text-accent font-semibold">100% VERIFIED</strong>
          </span>
        </div>

        {/* Right Side: Environment */}
        <div className="hidden md:flex items-center gap-3">
          <span className="flex items-center gap-1 text-text-secondary">
            <Activity className="w-3 h-3 text-accent" />
            WAZUH SIEM: HOSTED
          </span>
          <span className="text-border">|</span>
          <span className="text-text-muted">
            TARGET: KEC_INFRA
          </span>
        </div>
      </div>
    </div>
  )
}
