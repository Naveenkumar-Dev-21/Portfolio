'use client'

import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  FileText,
  Compass,
  HelpCircle,
  RotateCcw,
  X,
  SlidersHorizontal,
  Crosshair,
  MousePointer2,
  Radio,
  Shield,
  Gauge,
} from 'lucide-react'
import { LocationId, WORLD_LOCATIONS, WorldLocation } from '@/lib/world-config'
import type { ShipPose, TelemetrySnapshot } from '@/components/world/ship-controller'
import type { CombatSnapshot, RadarFeed } from '@/components/world/aerial-combat'
import { TacticalRadar } from '@/components/ui/tactical-radar'

export interface HudToast {
  id: number
  title: string
  detail?: string
  tone?: 'accent' | 'amber' | 'alert'
}

interface HudOverlayProps {
  telemetry: TelemetrySnapshot
  combat: CombatSnapshot
  mouseFlight: boolean
  activePanelId: LocationId | null
  isPaused: boolean
  showControlsGuide: boolean
  audioEnabled: boolean
  audioVolume: number
  quality: 'high' | 'medium' | 'low'
  reducedMotion: boolean
  shipPoseRef: React.MutableRefObject<ShipPose>
  radarRef: React.MutableRefObject<RadarFeed>
  visited: LocationId[]
  toast: HudToast | null
  showFps: boolean
  onToggleFps: () => void
  onResetSignal: () => void
  onOpenLocation: (id: LocationId) => void
  onWarpToLocation: (loc: WorldLocation) => void
  onTogglePause: () => void
  onToggleControlsGuide: () => void
  onToggleAudio: () => void
  onVolumeChange: (v: number) => void
  onQualityChange: (q: 'high' | 'medium' | 'low') => void
  onReducedMotionChange: (val: boolean) => void
  onToggleMouseFlight: () => void
  onSwitchToClassic: () => void
}

export function HudOverlay({
  telemetry,
  combat,
  mouseFlight,
  activePanelId,
  isPaused,
  showControlsGuide,
  audioEnabled,
  audioVolume,
  quality,
  reducedMotion,
  shipPoseRef,
  radarRef,
  visited,
  toast,
  showFps,
  onToggleFps,
  onResetSignal,
  onOpenLocation,
  onWarpToLocation,
  onTogglePause,
  onToggleControlsGuide,
  onToggleAudio,
  onVolumeChange,
  onQualityChange,
  onReducedMotionChange,
  onToggleMouseFlight,
  onSwitchToClassic,
}: HudOverlayProps) {
  const activeSector = telemetry.nearestLocation
    ? `${telemetry.nearestLocation.code} · ${telemetry.nearestLocation.name}`
    : 'SECTOR // FOREST CANOPY'
  const signalCount = visited.length
  const signalTotal = WORLD_LOCATIONS.length
  const signalComplete = signalCount >= signalTotal
  const inFlightView = !activePanelId && !isPaused

  return (
    <>
      {/* TOP NAVIGATION BAR */}
      <header
        className="fixed top-0 inset-x-0 z-30 p-3 sm:p-4 pointer-events-none"
        aria-label="3D exploration navigation"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
          {/* Brand + Active Location */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hud-glass">
            <span className="w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
            <span className="font-mono text-caption font-semibold tracking-wider text-text-primary">
              FORESTRANGER
            </span>
            <span className="hidden sm:inline text-border">|</span>
            <span className="hidden sm:inline font-mono text-[11px] text-accent">
              {activeSector}
            </span>
            <span className="md:hidden text-border">|</span>
            <span className="md:hidden font-mono text-[11px] text-[#D6A66B]">
              {combat.score} PTS
            </span>
            <span className="lg:hidden font-mono text-[11px] text-accent" aria-label={`Signal ${signalCount} of ${signalTotal} stations decoded`}>
              SIG {signalCount}/{signalTotal}
            </span>
          </div>

          {/* Direct Station Navigation (so visitors aren't forced to fly for info) */}
          <nav
            aria-label="Direct section navigation"
            className="hidden lg:flex items-center gap-1 px-1.5 py-1 rounded-lg hud-glass"
          >
            {WORLD_LOCATIONS.map((loc) => {
              const isNear = telemetry.nearestLocation?.id === loc.id
              const isOpen = activePanelId === loc.id
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onOpenLocation(loc.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] transition-colors ${
                    isOpen || isNear
                      ? 'bg-accent text-[#101915] font-semibold'
                      : 'text-text-secondary hover:text-text-primary hover:bg-forest/50'
                  }`}
                  aria-label={`${loc.name}${visited.includes(loc.id) ? ' (signal decoded)' : ''}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      visited.includes(loc.id)
                        ? isOpen || isNear
                          ? 'bg-[#101915]'
                          : 'bg-accent'
                        : 'border border-current opacity-60'
                    }`}
                    aria-hidden="true"
                  />
                  {loc.shortName}
                </button>
              )
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleMouseFlight}
              className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono text-[11px] transition-colors border ${
                mouseFlight
                  ? 'bg-accent text-[#101915] border-accent font-semibold'
                  : 'hud-glass text-text-secondary hover:text-accent hover:border-accent/40'
              }`}
              aria-label="Toggle Mouse Stick flight mode"
              title="Toggle Mouse Stick flight (M)"
            >
              <MousePointer2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{mouseFlight ? 'STICK: ON [M]' : 'STICK [M]'}</span>
            </button>

            <button
              type="button"
              onClick={onSwitchToClassic}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg hud-glass font-mono text-[11px] text-text-secondary hover:text-accent hover:border-accent/40 transition-colors"
              aria-label="Switch to Classic Portfolio"
            >
              <FileText className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">CLASSIC PORTFOLIO</span>
              <span className="sm:hidden">CLASSIC</span>
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              className="p-2 rounded-lg hud-glass text-text-secondary hover:text-accent transition-colors"
              aria-label={audioEnabled ? 'Mute audio' : 'Enable ambient audio'}
              title={audioEnabled ? 'Mute audio' : 'Enable ambient audio'}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4 text-accent" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleControlsGuide}
              className="hidden sm:inline-flex p-2 rounded-lg hud-glass text-text-secondary hover:text-accent transition-colors"
              aria-label="Toggle flight controls guide"
              title="Flight Controls"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePause}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hud-glass font-mono text-[11px] text-text-secondary hover:text-accent transition-colors"
              aria-label="Open pause and settings menu"
            >
              <Pause className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">MENU</span>
            </button>
          </div>
        </div>

        {/* Mobile Quick Station Row */}
        <div className="lg:hidden mt-2 flex items-center gap-1.5 overflow-x-auto pb-1 pointer-events-auto">
          {WORLD_LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => onOpenLocation(loc.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hud-glass font-mono text-[11px] text-text-secondary hover:text-accent whitespace-nowrap"
              aria-label={`${loc.name}${visited.includes(loc.id) ? ' (signal decoded)' : ''}`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${visited.includes(loc.id) ? 'bg-accent' : 'border border-current opacity-60'}`}
                aria-hidden="true"
              />
              {loc.shortName}
            </button>
          ))}
        </div>
      </header>

      {/* CENTER FLIGHT ATTITUDE HORIZON & AIMING RETICLE (when airborne) */}
      {inFlightView && combat.damageSeq > 0 && (
        <div key={`dmg-${combat.damageSeq}`} className="fixed inset-0 z-10 pointer-events-none hud-damage" aria-hidden="true" />
      )}

      {inFlightView && !telemetry.landed && (
        <div
          className="fixed inset-0 z-10 pointer-events-none flex items-center justify-center"
          aria-hidden="true"
        >
          {combat.hitSeq > 0 && (
            <div key={`hit-${combat.hitSeq}`} className="absolute w-9 h-9 hud-hitmarker">
              <span className="absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2 bg-[#FFB870]" />
              <span className="absolute left-1/2 bottom-0 h-2.5 w-0.5 -translate-x-1/2 bg-[#FFB870]" />
              <span className="absolute top-1/2 left-0 w-2.5 h-0.5 -translate-y-1/2 bg-[#FFB870]" />
              <span className="absolute top-1/2 right-0 w-2.5 h-0.5 -translate-y-1/2 bg-[#FFB870]" />
            </div>
          )}
          {(telemetry.autopilot || combat.shieldDown) && (
            <div className="absolute top-[calc(50%+56px)] left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.18em] whitespace-nowrap">
              {telemetry.autopilot ? (
                <span className="text-accent">AUTOPILOT // EN ROUTE</span>
              ) : (
                <span className="text-[#E05252]">SHIELD DOWN // REBOOTING</span>
              )}
            </div>
          )}
          <div
            className="relative w-32 h-24 flex items-center justify-center opacity-55 transition-transform duration-75"
            style={{
              transform: `rotate(${-telemetry.rollDeg * 0.6}deg) translateY(${telemetry.pitchDeg * 0.8}px)`,
            }}
          >
            {/* Artificial horizon brackets */}
            <div className="w-24 h-px bg-gradient-to-r from-transparent via-[#8BDCCB] to-transparent" />
            <div className="absolute left-2 w-2 h-3 border-l border-t border-b border-[#8BDCCB]/70" />
            <div className="absolute right-2 w-2 h-3 border-r border-t border-b border-[#8BDCCB]/70" />
            <div className="absolute w-1.5 h-1.5 rounded-full bg-[#8BDCCB]" />
          </div>
        </div>
      )}

      {/* BOTTOM-LEFT MINIMAL TELEMETRY (Desktop) */}
      {!activePanelId && !isPaused && (
        <div className="fixed bottom-4 left-4 z-20 hidden md:flex flex-col gap-2 pointer-events-none">
          <div className="px-3.5 py-2.5 rounded-lg hud-glass font-mono text-[11px] flex items-center gap-4">
            <div>
              <div className="text-[10px] text-text-secondary">RANGER-01</div>
              <div className="text-accent font-semibold">{telemetry.landed ? 'LANDED' : 'FLIGHT'}</div>
            </div>
            <div className="h-6 w-px bg-border/70" />
            <div>
              <div className="text-[10px] text-text-secondary">AIRSPEED</div>
              <div className="text-text-primary font-semibold">{telemetry.speed.toFixed(1)} M/S</div>
            </div>
            <div>
              <div className="text-[10px] text-text-secondary">ALT</div>
              <div className="text-text-primary font-semibold">{telemetry.altitude.toFixed(1)} M</div>
            </div>
            <div>
              <div className="text-[10px] text-text-secondary">PITCH</div>
              <div className="text-text-primary font-semibold">{telemetry.pitchDeg}°</div>
            </div>
            <div className="w-20">
              <div className="flex items-center justify-between text-[10px] text-text-secondary mb-1">
                <span>BOOST</span>
                <span>{telemetry.boostEnergy}%</span>
              </div>
              <div className="w-full h-1 rounded-full bg-forest overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-100"
                  style={{ width: `${telemetry.boostEnergy}%` }}
                />
              </div>
            </div>
            <div className="w-20">
              <div className="flex items-center justify-between text-[10px] text-text-secondary mb-1">
                <span className="inline-flex items-center gap-1">
                  <Shield className="w-2.5 h-2.5" aria-hidden="true" />
                  SHLD
                </span>
                <span className={combat.shieldDown ? 'text-[#E05252]' : ''}>
                  {combat.shieldDown ? 'RBT' : `${combat.shield}%`}
                </span>
              </div>
              <div className="w-full h-1 rounded-full bg-forest overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 ${
                    combat.shieldDown ? 'bg-[#E05252]/60' : combat.shield < 40 ? 'bg-[#D6A66B]' : 'bg-[#67E8F9]'
                  }`}
                  style={{ width: `${combat.shieldDown ? 100 : combat.shield}%` }}
                />
              </div>
            </div>
            <div className="h-6 w-px bg-border/70" />
            <div className="flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5 text-[#D6A66B]" aria-hidden="true" />
              <div>
                <div className="text-[10px] text-text-secondary">
                  DRONES · W{combat.wave}
                  {combat.locked && (
                    <span className="ml-1.5 px-1 rounded-sm bg-[#D6A66B] text-[#101915] font-semibold">LOCK</span>
                  )}
                </div>
                <div className="text-[#D6A66B] font-semibold">{combat.score} PTS</div>
              </div>
            </div>
          </div>

          {showControlsGuide && (
            <div className="px-3 py-1.5 rounded-lg hud-glass font-mono text-[11px] text-text-secondary flex flex-wrap items-center gap-x-3 gap-y-1 pointer-events-auto">
              <span><strong className="text-text-primary">W / S</strong> Throttle</span>
              <span><strong className="text-text-primary">A / D</strong> Bank</span>
              <span><strong className="text-text-primary">↑ / ↓ · Q / C</strong> Pitch</span>
              <span><strong className="text-text-primary">M</strong> Mouse Stick</span>
              <span><strong className="text-text-primary">F / Click</strong> Shoot</span>
              <span><strong className="text-text-primary">Space</strong> Boost</span>
              <span><strong className="text-text-primary">E</strong> Station</span>
              <span><strong className="text-text-primary">L</strong> Land</span>
              <button
                type="button"
                onClick={onToggleControlsGuide}
                className="text-text-muted hover:text-text-primary ml-1"
                aria-label="Hide controls guide"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* SIGNAL TRACKER + TACTICAL RADAR (large screens: bottom-right) */}
      {inFlightView && (
        <div className="fixed bottom-4 right-4 z-20 hidden lg:flex flex-col items-end gap-2 pointer-events-none">
          <div
            className="px-3 py-2 rounded-lg hud-glass font-mono text-[11px] w-[164px]"
            aria-label={`The Lost Signal: ${signalCount} of ${signalTotal} stations decoded, ${combat.destroyed} drones cleared`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-text-secondary">
                <Radio className={`w-3 h-3 ${signalComplete ? 'text-accent' : 'text-text-secondary'}`} aria-hidden="true" />
                SIGNAL
              </span>
              <span className={signalComplete ? 'text-accent font-semibold' : 'text-text-primary font-semibold'}>
                {signalComplete ? 'RESTORED' : `${signalCount}/${signalTotal}`}
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden="true">
              {WORLD_LOCATIONS.map((loc) => (
                <span
                  key={loc.id}
                  title={loc.name}
                  className={`h-1 rounded-full ${visited.includes(loc.id) ? 'bg-accent' : 'bg-forest'}`}
                />
              ))}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-text-secondary">
              <span>DRONES CLEARED</span>
              <span className="text-[#D6A66B] font-semibold">{combat.destroyed}</span>
            </div>
          </div>
          <TacticalRadar
            shipPoseRef={shipPoseRef}
            radarRef={radarRef}
            visited={visited}
            size={164}
            reducedMotion={reducedMotion}
          />
        </div>
      )}

      {/* Compact radar below the lg breakpoint */}
      {inFlightView && (
        <div className="fixed top-[96px] right-3 z-20 lg:hidden pointer-events-none">
          <TacticalRadar
            shipPoseRef={shipPoseRef}
            radarRef={radarRef}
            visited={visited}
            size={104}
            range={70}
            reducedMotion={reducedMotion}
          />
        </div>
      )}

      {/* EVENT TOASTS (signal decoded, wave cleared, shield) */}
      {toast && !isPaused && (
        <div className="fixed top-[132px] lg:top-[72px] left-1/2 -translate-x-1/2 z-30 pointer-events-none" role="status" aria-live="polite">
          <div
            key={toast.id}
            className={`hud-toast px-4 py-2 rounded-lg hud-glass-strong font-mono text-center border ${
              toast.tone === 'alert'
                ? 'border-[#E05252]/60'
                : toast.tone === 'amber'
                  ? 'border-[#D6A66B]/60'
                  : 'border-accent/60'
            }`}
          >
            <div
              className={`text-[12px] font-semibold tracking-[0.16em] ${
                toast.tone === 'alert' ? 'text-[#E05252]' : toast.tone === 'amber' ? 'text-[#D6A66B]' : 'text-accent'
              }`}
            >
              {toast.title}
            </div>
            {toast.detail && <div className="text-[11px] text-text-secondary mt-0.5">{toast.detail}</div>}
          </div>
        </div>
      )}

      {/* CENTER-BOTTOM INTERACTION PROMPT */}
      {telemetry.nearestLocation && !activePanelId && !isPaused && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
          <button
            type="button"
            onClick={() => onOpenLocation(telemetry.nearestLocation!.id)}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl hud-glass-strong border border-accent/60 text-text-primary shadow-xl hover:border-accent transition-all"
          >
            <span className="px-2 py-0.5 rounded bg-accent text-[#101915] font-mono text-caption font-bold">
              E
            </span>
            <div className="text-left">
              <div className="font-sans text-body-sm font-semibold leading-tight">
                {telemetry.nearestLocation.name}
              </div>
              <div className="font-mono text-[11px] text-accent">
                {telemetry.nearestLocation.portfolioFocus}
              </div>
            </div>
            <Compass className="w-4 h-4 text-accent ml-1" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* PAUSE & SETTINGS MODAL */}
      {isPaused && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B120F]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-menu-title"
        >
          <div className="w-full max-w-lg rounded-xl hud-glass-strong p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-accent" aria-hidden="true" />
                <h2 id="pause-menu-title" className="font-sans text-lg font-semibold text-text-primary">
                  Flight Deck & Settings
                </h2>
              </div>
              <button
                type="button"
                onClick={onTogglePause}
                className="p-1.5 rounded-lg border border-border text-text-secondary hover:text-accent"
                aria-label="Resume exploration"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Audio Settings */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-caption text-text-secondary">AMBIENT & ENGINE AUDIO</span>
                <button
                  type="button"
                  onClick={onToggleAudio}
                  className={`px-3 py-1 rounded-md font-mono text-caption border ${
                    audioEnabled
                      ? 'bg-accent text-[#101915] border-accent font-semibold'
                      : 'bg-surface text-text-secondary border-border'
                  }`}
                >
                  {audioEnabled ? 'ENABLED' : 'MUTED'}
                </button>
              </div>
              <label className="flex items-center gap-3 text-caption font-mono text-text-secondary">
                <span>Volume</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioVolume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  className="flex-1 accent-[#8BDCCB]"
                />
                <span>{Math.round(audioVolume * 100)}%</span>
              </label>
            </div>

            {/* Graphics Quality */}
            <div className="space-y-2">
              <span className="block font-mono text-caption text-text-secondary">RENDERING QUALITY</span>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onQualityChange(q)}
                    className={`py-1.5 rounded-lg font-mono text-caption uppercase border transition-colors ${
                      quality === q
                        ? 'bg-accent text-[#101915] border-accent font-semibold'
                        : 'bg-surface text-text-secondary border-border hover:text-text-primary'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Reduced Motion */}
            <div className="flex items-center justify-between pt-1">
              <span className="font-mono text-caption text-text-secondary">REDUCED MOTION</span>
              <button
                type="button"
                onClick={() => onReducedMotionChange(!reducedMotion)}
                className={`px-3 py-1 rounded-md font-mono text-caption border ${
                  reducedMotion
                    ? 'bg-accent text-[#101915] border-accent font-semibold'
                    : 'bg-surface text-text-secondary border-border'
                }`}
              >
                {reducedMotion ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Performance overlay */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary">
                <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                FPS / TELEMETRY OVERLAY
              </span>
              <button
                type="button"
                onClick={onToggleFps}
                aria-pressed={showFps}
                className={`px-3 py-1 rounded-md font-mono text-caption border ${
                  showFps
                    ? 'bg-accent text-[#101915] border-accent font-semibold'
                    : 'bg-surface text-text-secondary border-border'
                }`}
              >
                {showFps ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Lost Signal progress */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-caption text-text-secondary">
                <Radio className="w-3.5 h-3.5" aria-hidden="true" />
                SIGNAL DECODED {signalCount}/{signalTotal}
              </span>
              <button
                type="button"
                onClick={onResetSignal}
                disabled={signalCount === 0}
                className="px-3 py-1 rounded-md font-mono text-caption border bg-surface text-text-secondary border-border hover:text-accent disabled:opacity-40 disabled:hover:text-text-secondary"
              >
                RESET
              </button>
            </div>

            {/* Quick Station Warp */}
            <div className="space-y-2 pt-2 border-t border-border">
              <span className="block font-mono text-caption text-text-secondary">AUTOPILOT RANGER-01 TO STATION</span>
              <div className="flex flex-wrap gap-1.5">
                {WORLD_LOCATIONS.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onWarpToLocation(loc)
                      onTogglePause()
                    }}
                    className="px-2.5 py-1 rounded-md bg-surface border border-border font-mono text-[11px] text-text-secondary hover:text-accent hover:border-accent/40"
                  >
                    {loc.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  onWarpToLocation(WORLD_LOCATIONS[0])
                  onTogglePause()
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface text-caption font-mono text-text-secondary hover:text-accent"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset Ship</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSwitchToClassic}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface text-caption font-mono text-text-secondary hover:text-accent"
                >
                  <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Classic Portfolio</span>
                </button>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-[#101915] text-caption font-mono font-semibold hover:bg-accent-muted"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Resume</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

