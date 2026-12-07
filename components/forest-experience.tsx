'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import {
  LocationId,
  WORLD_LOCATIONS,
  WorldLocation,
  isWebGLAvailable,
} from '@/lib/world-config'
import { audioEngine } from '@/lib/audio-engine'
import { personalInfo } from '@/lib/data'
import type { ShipInputState, ShipPose, TelemetrySnapshot } from '@/components/world/ship-controller'
import { INITIAL_COMBAT, type CombatSnapshot, type RadarFeed } from '@/components/world/aerial-combat'
import type { PerfStats } from '@/components/world/forest-scene'
import { HudOverlay, type HudToast } from '@/components/ui/hud-overlay'
import { PerfOverlay } from '@/components/ui/perf-overlay'
import { IntroSequence } from '@/components/ui/intro-sequence'
import { MobileControls } from '@/components/ui/mobile-controls'
import { LocationPanel } from '@/components/ui/location-panel'
import { ClassicPortfolio } from '@/components/classic-portfolio'

const SIGNAL_STORAGE_KEY = 'forestranger:signal-visited'
const FPS_STORAGE_KEY = 'forestranger:show-fps'

function loadVisited(): LocationId[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(SIGNAL_STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    const valid = new Set<string>(WORLD_LOCATIONS.map((l) => l.id))
    return Array.isArray(parsed) ? (parsed.filter((id) => typeof id === 'string' && valid.has(id)) as LocationId[]) : []
  } catch {
    return []
  }
}

function persist(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* storage unavailable (private mode) — progress simply isn't remembered */
  }
}

const ForestScene = dynamic(
  () => import('@/components/world/forest-scene').then((m) => m.ForestScene),
  { ssr: false }
)

export function ForestExperience() {
  const [mounted, setMounted] = useState(false)
  const [webglSupported, setWebglSupported] = useState(true)
  const [mode, setMode] = useState<'3d' | 'classic'>('3d')
  const [sceneReady, setSceneReady] = useState(false)

  const [introMode, setIntroMode] = useState(true)
  const [introProgress, setIntroProgress] = useState(0)

  const [activePanelId, setActivePanelId] = useState<LocationId | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [showControlsGuide, setShowControlsGuide] = useState(true)

  const [quality, setQuality] = useState<'high' | 'medium' | 'low'>('medium')
  const [reducedMotion, setReducedMotion] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(false)
  const [audioVolume, setAudioVolume] = useState(0.45)
  const [mouseFlight, setMouseFlight] = useState(false)

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    speed: 0,
    altitude: 0.7,
    verticalSpeed: 0,
    pitchDeg: 0,
    rollDeg: 0,
    boostEnergy: 100,
    landed: true,
    nearestLocation: WORLD_LOCATIONS[0],
    shipX: 0,
    shipZ: 2.0,
    autopilot: false,
  })
  const [combat, setCombat] = useState<CombatSnapshot>(INITIAL_COMBAT)

  // "The Lost Signal": stations whose panel has been opened (by flight, nav or quick-jump)
  const [visited, setVisited] = useState<LocationId[]>(loadVisited)
  const [showFps, setShowFps] = useState(
    () => typeof window !== 'undefined' && window.localStorage?.getItem(FPS_STORAGE_KEY) === '1'
  )
  const [toast, setToast] = useState<HudToast | null>(null)
  const toastTimerRef = useRef<number | null>(null)
  const toastSeqRef = useRef(0)
  const lastWaveRef = useRef(1)
  const lastShieldDownRef = useRef(false)

  const shipPoseRef = useRef<ShipPose>({
    x: 0,
    y: 0.72,
    z: 2.0,
    yaw: 0,
    pitch: 0,
    roll: 0,
    landed: true,
  })
  const radarRef = useRef<RadarFeed>({ drones: [], lockIndex: -1 })
  const perfRef = useRef<PerfStats>({ fps: 0, frameMs: 0, drawCalls: 0, triangles: 0 })

  const inputRef = useRef<ShipInputState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    pitchUp: false,
    pitchDown: false,
    boost: false,
    fire: false,
    joyX: 0,
    joyY: 0,
    mobileThrottle: false,
    mouseSteerYaw: 0,
    mouseSteerPitch: 0,
    camOrbitYaw: 0,
    camOrbitPitch: 0,
  })
  const warpTargetRef = useRef<WorldLocation | null>(null)
  const landToggleRef = useRef(false)

  // Initial client capability detection
  useEffect(() => {
    setMounted(true)

    const hasWebGL = isWebGLAvailable()
    setWebglSupported(hasWebGL)
    if (!hasWebGL) {
      setMode('classic')
      return
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setReducedMotion(prefersReduced)
    if (prefersReduced) {
      setIntroMode(false)
      setIntroProgress(1)
    }

    // Adaptive default quality for mobile & integrated GPUs vs dedicated GPUs
    const isSmallScreen = window.innerWidth < 768
    const cores = navigator.hardwareConcurrency || 4
    if (isSmallScreen || cores <= 4) {
      setQuality('low')
    } else if (cores >= 8 && window.devicePixelRatio >= 1) {
      setQuality('high')
    } else {
      setQuality('medium')
    }

    return () => {
      audioEngine.dispose()
    }
  }, [])

  // Cinematic intro progress timer (~4.2s)
  useEffect(() => {
    if (!sceneReady || !introMode || mode !== '3d') return
    const start = performance.now()
    const duration = 4200
    let raf = 0

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setIntroProgress(p)
      if (p < 1) {
        raf = requestAnimationFrame(tick)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sceneReady, introMode, mode])

  // Escape key toggles pause when no panel is open
  useEffect(() => {
    if (mode !== '3d') return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activePanelId) {
          setActivePanelId(null)
        } else if (introMode) {
          setIntroMode(false)
          setIntroProgress(1)
        } else {
          setIsPaused((prev) => !prev)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mode, activePanelId, introMode])

  const handleToggleAudio = useCallback(() => {
    const next = !audioEnabled
    setAudioEnabled(next)
    audioEngine.setEnabled(next)
  }, [audioEnabled])

  const handleVolumeChange = useCallback((v: number) => {
    setAudioVolume(v)
    audioEngine.setVolume(v)
  }, [])

  const handleToggleMouseFlight = useCallback(() => {
    setMouseFlight((prev) => !prev)
  }, [])

  const handleSwitchToClassic = useCallback(() => {
    audioEngine.setEnabled(false)
    setAudioEnabled(false)
    setMouseFlight(false)
    setActivePanelId(null)
    setIsPaused(false)
    setMode('classic')
  }, [])

  const handleSwitchTo3D = useCallback(() => {
    if (!webglSupported) return
    setSceneReady(false)
    setIntroMode(false)
    setIntroProgress(1)
    setMode('3d')
  }, [webglSupported])

  const showToast = useCallback((t: Omit<HudToast, 'id'>, ms = 3200) => {
    toastSeqRef.current += 1
    setToast({ ...t, id: toastSeqRef.current })
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), ms)
  }, [])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  /** Single entry point for opening a station panel — also records signal discovery. */
  const openPanel = useCallback(
    (id: LocationId) => {
      setActivePanelId(id)
      if (visited.includes(id)) return
      const next = [...visited, id]
      setVisited(next)
      persist(SIGNAL_STORAGE_KEY, JSON.stringify(next))
      const loc = WORLD_LOCATIONS.find((l) => l.id === id)
      const complete = next.length >= WORLD_LOCATIONS.length
      audioEngine.playDiscovery(complete)
      showToast(
        complete
          ? { title: 'SIGNAL RESTORED', detail: 'All five stations decoded — transmission complete', tone: 'accent' }
          : {
              title: `SIGNAL FRAGMENT ${next.length}/${WORLD_LOCATIONS.length}`,
              detail: loc ? `${loc.code} · ${loc.name} decoded` : undefined,
              tone: 'accent',
            },
        complete ? 5200 : 3200
      )
    },
    [visited, showToast]
  )

  const handleResetSignal = useCallback(() => {
    setVisited([])
    persist(SIGNAL_STORAGE_KEY, '[]')
  }, [])

  const handleToggleFps = useCallback(() => {
    setShowFps((prev) => {
      persist(FPS_STORAGE_KEY, prev ? '0' : '1')
      return !prev
    })
  }, [])

  const handleCombatUpdate = useCallback(
    (snap: CombatSnapshot) => {
      if (snap.wave > lastWaveRef.current) {
        showToast({ title: `WAVE ${lastWaveRef.current} CLEARED`, detail: `Wave ${snap.wave} drones inbound`, tone: 'amber' })
      }
      lastWaveRef.current = snap.wave
      if (snap.shieldDown && !lastShieldDownRef.current) {
        showToast({ title: 'SHIELD DOWN', detail: 'Auto-reboot in progress — keep flying', tone: 'alert' }, 2400)
      }
      lastShieldDownRef.current = snap.shieldDown
      setCombat(snap)
    },
    [showToast]
  )

  const handleInteractRequest = useCallback((loc: WorldLocation) => openPanel(loc.id), [openPanel])

  const handleWarpToLocation = useCallback((loc: WorldLocation) => {
    warpTargetRef.current = loc
  }, [])

  // SSR / pre-hydration: render ClassicPortfolio so search engines & no-JS visitors get full content immediately
  if (!mounted || mode === 'classic') {
    return (
      <ClassicPortfolio
        onSwitchTo3D={webglSupported ? handleSwitchTo3D : undefined}
        webglSupported={webglSupported}
        webglUnavailableNotice={mounted && !webglSupported}
      />
    )
  }

  return (
    <main id="main-content" className="relative w-screen h-screen overflow-hidden bg-[#101915]">
      {/* Accessible screen-reader summary & skip to classic mode */}
      <div className="sr-only">
        <h1>
          FORESTRANGER — The Lost Signal: {personalInfo.name}, {personalInfo.designation}
        </h1>
        <p>{personalInfo.bio}</p>
        <button type="button" onClick={handleSwitchToClassic}>
          Switch to Classic Accessible Portfolio
        </button>
      </div>

      {/* 3D World Canvas */}
      <ForestScene
        quality={quality}
        reducedMotion={reducedMotion}
        isPaused={isPaused}
        activePanelId={activePanelId}
        introMode={introMode}
        introProgress={introProgress}
        mouseFlight={mouseFlight}
        nearestLocationId={telemetry.nearestLocation?.id ?? null}
        inputRef={inputRef}
        shipPoseRef={shipPoseRef}
        radarRef={radarRef}
        perfRef={perfRef}
        warpTargetRef={warpTargetRef}
        landToggleRef={landToggleRef}
        onTelemetry={setTelemetry}
        onCombatUpdate={handleCombatUpdate}
        onInteractRequest={handleInteractRequest}
        onToggleMouseFlight={handleToggleMouseFlight}
        onSceneReady={() => setSceneReady(true)}
      />

      {/* Loading Screen */}
      {!sceneReady && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#101915] px-6 text-center">
          <div className="w-12 h-12 rounded-xl border border-accent/40 bg-forest/50 flex items-center justify-center mb-4">
            <span className="w-3 h-3 rounded-full bg-accent animate-ping" />
          </div>
          <p className="font-mono text-caption tracking-[0.2em] text-accent uppercase">
            FORESTRANGER // THE LOST SIGNAL
          </p>
          <p className="font-mono text-caption text-text-secondary mt-2">
            Generating procedural forest & initializing RANGER-01...
          </p>
          <button
            type="button"
            onClick={handleSwitchToClassic}
            className="mt-6 px-4 py-2 rounded-lg border border-border bg-surface text-caption font-mono text-text-secondary hover:text-accent"
          >
            Open Classic Portfolio Instead
          </button>
        </div>
      )}

      {/* Optional Short Cinematic Intro */}
      {sceneReady && introMode && (
        <IntroSequence
          progress={introProgress}
          onStartExploration={() => {
            setIntroMode(false)
            setIntroProgress(1)
          }}
          onSkip={() => {
            setIntroMode(false)
            setIntroProgress(1)
          }}
          onSwitchToClassic={handleSwitchToClassic}
        />
      )}

      {/* Active Gameplay HUD & Menus */}
      {sceneReady && !introMode && (
        <>
          <HudOverlay
            telemetry={telemetry}
            combat={combat}
            mouseFlight={mouseFlight}
            activePanelId={activePanelId}
            isPaused={isPaused}
            showControlsGuide={showControlsGuide}
            audioEnabled={audioEnabled}
            audioVolume={audioVolume}
            quality={quality}
            reducedMotion={reducedMotion}
            shipPoseRef={shipPoseRef}
            radarRef={radarRef}
            visited={visited}
            toast={toast}
            showFps={showFps}
            onToggleFps={handleToggleFps}
            onResetSignal={handleResetSignal}
            onOpenLocation={(id) => {
              audioEngine.playInteract()
              openPanel(id)
            }}
            onWarpToLocation={handleWarpToLocation}
            onTogglePause={() => setIsPaused((p) => !p)}
            onToggleControlsGuide={() => setShowControlsGuide((c) => !c)}
            onToggleAudio={handleToggleAudio}
            onVolumeChange={handleVolumeChange}
            onQualityChange={setQuality}
            onReducedMotionChange={setReducedMotion}
            onToggleMouseFlight={handleToggleMouseFlight}
            onSwitchToClassic={handleSwitchToClassic}
          />

          {showFps && <PerfOverlay perfRef={perfRef} quality={quality} />}

          {!activePanelId && !isPaused && (
            <MobileControls
              inputRef={inputRef}
              nearestLocation={telemetry.nearestLocation}
              landed={telemetry.landed}
              onInteract={handleInteractRequest}
              onLandToggle={() => {
                landToggleRef.current = true
              }}
            />
          )}
        </>
      )}

      {/* Portfolio Information Modal for the 5 World Locations */}
      {activePanelId && (
        <LocationPanel
          locationId={activePanelId}
          onClose={() => setActivePanelId(null)}
          onSelectLocation={openPanel}
          onWarpToLocation={handleWarpToLocation}
        />
      )}
    </main>
  )
}

