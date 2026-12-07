'use client'

import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { LocationId, WorldLocation } from '@/lib/world-config'
import { ForestTerrain } from './forest-terrain'
import { ProceduralForest } from './procedural-forest'
import { AtmosphereEffects } from './atmosphere-effects'
import { WorldDestinations } from './world-destinations'
import { ShipController, ShipInputState, ShipPose, TelemetrySnapshot } from './ship-controller'
import { AerialCombat, CameraShake, CombatSnapshot, RadarFeed } from './aerial-combat'

export interface PerfStats {
  fps: number
  frameMs: number
  drawCalls: number
  triangles: number
}

const SHADOW_EXTENT = 52
const SUN_OFFSET = new THREE.Vector3(48, 36, -38)
const SUN_DIR = SUN_OFFSET.clone().normalize()
const SUN_RIGHT = new THREE.Vector3(0, 1, 0).cross(SUN_DIR).normalize()
const SUN_UP = SUN_DIR.clone().cross(SUN_RIGHT).normalize()

/**
 * Key sun light whose shadow frustum follows RANGER-01. The follow point is
 * snapped to whole shadow-map texels in light space so shadows don't shimmer.
 */
function SunLight({
  quality,
  shipPoseRef,
}: {
  quality: 'high' | 'medium' | 'low'
  shipPoseRef: React.MutableRefObject<ShipPose>
}) {
  const lightRef = useRef<THREE.DirectionalLight>(null)
  const scene = useThree((st) => st.scene)
  const mapSize = quality === 'high' ? 2048 : 1024

  useEffect(() => {
    const light = lightRef.current
    if (!light) return
    scene.add(light.target)
    return () => {
      scene.remove(light.target)
    }
  }, [scene])

  useFrame(() => {
    const light = lightRef.current
    if (!light) return
    const p = shipPoseRef.current
    const texel = (SHADOW_EXTENT * 2) / mapSize
    const u = Math.round((p.x * SUN_RIGHT.x + p.z * SUN_RIGHT.z) / texel) * texel
    const v = Math.round((p.x * SUN_UP.x + p.z * SUN_UP.z) / texel) * texel
    const w = p.x * SUN_DIR.x + p.z * SUN_DIR.z
    const tx = SUN_RIGHT.x * u + SUN_UP.x * v + SUN_DIR.x * w
    const ty = SUN_RIGHT.y * u + SUN_UP.y * v + SUN_DIR.y * w
    const tz = SUN_RIGHT.z * u + SUN_UP.z * v + SUN_DIR.z * w
    light.target.position.set(tx, ty, tz)
    light.position.set(tx + SUN_OFFSET.x, ty + SUN_OFFSET.y, tz + SUN_OFFSET.z)
  })

  return (
    <directionalLight
      ref={lightRef}
      position={[SUN_OFFSET.x, SUN_OFFSET.y, SUN_OFFSET.z]}
      intensity={2.45}
      color="#FFD6A5"
      castShadow={quality !== 'low'}
      shadow-mapSize-width={mapSize}
      shadow-mapSize-height={mapSize}
      shadow-camera-near={10}
      shadow-camera-far={165}
      shadow-camera-left={-SHADOW_EXTENT}
      shadow-camera-right={SHADOW_EXTENT}
      shadow-camera-top={SHADOW_EXTENT}
      shadow-camera-bottom={-SHADOW_EXTENT}
      shadow-bias={-0.0004}
      shadow-normalBias={0.025}
    />
  )
}

/** Samples frame rate & renderer stats into a ref for the optional FPS overlay. */
function PerfProbe({ perfRef }: { perfRef: React.MutableRefObject<PerfStats> }) {
  const acc = useRef({ frames: 0, time: 0 })
  useFrame((state, delta) => {
    const a = acc.current
    // Accumulate stats across every render pass in a frame (shadow, env, main), reset manually below
    const info = state.gl.info
    if (info.autoReset) info.autoReset = false
    a.frames += 1
    a.time += delta
    if (a.time >= 0.5) {
      perfRef.current.fps = a.frames / a.time
      perfRef.current.frameMs = (a.time / a.frames) * 1000
      perfRef.current.drawCalls = info.render.calls
      perfRef.current.triangles = info.render.triangles
      a.frames = 0
      a.time = 0
    }
    info.reset()
  })
  return null
}

export interface ForestSceneProps {
  quality: 'high' | 'medium' | 'low'
  reducedMotion: boolean
  isPaused: boolean
  activePanelId: LocationId | null
  introMode: boolean
  introProgress: number
  mouseFlight: boolean
  nearestLocationId: LocationId | null
  inputRef: React.MutableRefObject<ShipInputState>
  shipPoseRef: React.MutableRefObject<ShipPose>
  radarRef: React.MutableRefObject<RadarFeed>
  perfRef: React.MutableRefObject<PerfStats>
  warpTargetRef: React.MutableRefObject<WorldLocation | null>
  landToggleRef: React.MutableRefObject<boolean>
  onTelemetry: (snap: TelemetrySnapshot) => void
  onCombatUpdate: (snap: CombatSnapshot) => void
  onInteractRequest: (loc: WorldLocation) => void
  onToggleMouseFlight: () => void
  onSceneReady: () => void
}

export function ForestScene({
  quality,
  reducedMotion,
  isPaused,
  activePanelId,
  introMode,
  introProgress,
  mouseFlight,
  nearestLocationId,
  inputRef,
  shipPoseRef,
  radarRef,
  perfRef,
  warpTargetRef,
  landToggleRef,
  onTelemetry,
  onCombatUpdate,
  onInteractRequest,
  onToggleMouseFlight,
  onSceneReady,
}: ForestSceneProps) {
  const dragRef = useRef<{
    active: boolean
    startX: number
    startY: number
    lastX: number
    lastY: number
    moved: boolean
  }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  })

  const shakeRef = useRef<CameraShake>({ trauma: 0 })

  const firePulseTimerRef = useRef<number | null>(null)

  // Keyboard flight & combat controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const key = e.key.toLowerCase()
      const inp = inputRef.current
      if (key === 'w') inp.forward = true
      if (key === 's') inp.backward = true
      if (key === 'a' || key === 'arrowleft') inp.left = true
      if (key === 'd' || key === 'arrowright') inp.right = true
      if (key === 'q' || key === 'arrowup' || e.code === 'PageUp') inp.pitchUp = true
      if (key === 'c' || key === 'z' || key === 'arrowdown' || e.code === 'PageDown') inp.pitchDown = true
      if (key === 'f' || e.key === 'Shift') inp.fire = true
      if (key === 'm' && !activePanelId && !isPaused && !introMode) {
        onToggleMouseFlight()
      }
      if (e.code === 'Space') {
        inp.boost = true
        if (!activePanelId && !isPaused && !introMode) {
          e.preventDefault()
        }
      }
    }

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      const inp = inputRef.current
      if (key === 'w') inp.forward = false
      if (key === 's') inp.backward = false
      if (key === 'a' || key === 'arrowleft') inp.left = false
      if (key === 'd' || key === 'arrowright') inp.right = false
      if (key === 'q' || key === 'arrowup' || e.code === 'PageUp') inp.pitchUp = false
      if (key === 'c' || key === 'z' || key === 'arrowdown' || e.code === 'PageDown') inp.pitchDown = false
      if (key === 'f' || e.key === 'Shift') inp.fire = false
      if (e.code === 'Space') inp.boost = false
    }

    const onBlur = () => {
      const inp = inputRef.current
      inp.forward = false
      inp.backward = false
      inp.left = false
      inp.right = false
      inp.pitchUp = false
      inp.pitchDown = false
      inp.fire = false
      inp.boost = false
      inp.mouseSteerYaw = 0
      inp.mouseSteerPitch = 0
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      if (firePulseTimerRef.current) window.clearTimeout(firePulseTimerRef.current)
    }
  }, [inputRef, activePanelId, isPaused, introMode, onToggleMouseFlight])

  // Clear mouse steering whenever Mouse Flight is disabled
  useEffect(() => {
    if (!mouseFlight) {
      inputRef.current.mouseSteerYaw = 0
      inputRef.current.mouseSteerPitch = 0
    }
  }, [mouseFlight, inputRef])

  const dpr: [number, number] =
    quality === 'low' ? [1, 1] : quality === 'medium' ? [1, 1.5] : [1, 2]

  return (
    <div
      className={`fixed inset-0 z-0 select-none touch-none bg-[#8C9D8B] ${
        mouseFlight && !activePanelId && !isPaused && !introMode ? 'cursor-crosshair' : ''
      }`}
      onPointerDown={(e) => {
        if (activePanelId || isPaused || introMode) return
        if (mouseFlight && e.button === 0) {
          inputRef.current.fire = true
          return
        }
        dragRef.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          lastX: e.clientX,
          lastY: e.clientY,
          moved: false,
        }
      }}
      onPointerMove={(e) => {
        if (activePanelId || isPaused || introMode) return

        // Virtual flight stick steering when Mouse Flight mode is active
        if (mouseFlight) {
          const nx = (e.clientX / window.innerWidth) * 2 - 1
          const ny = (e.clientY / window.innerHeight) * 2 - 1
          const deadzone = 0.08
          const applyDead = (v: number) =>
            Math.abs(v) < deadzone ? 0 : (v - Math.sign(v) * deadzone) / (1 - deadzone)
          inputRef.current.mouseSteerYaw = THREE.MathUtils.clamp(applyDead(nx), -1, 1)
          inputRef.current.mouseSteerPitch = THREE.MathUtils.clamp(-applyDead(ny), -1, 1)
          return
        }

        if (!dragRef.current.active) return
        if (Math.hypot(e.clientX - dragRef.current.startX, e.clientY - dragRef.current.startY) > 6) {
          dragRef.current.moved = true
        }
        const dx = e.clientX - dragRef.current.lastX
        const dy = e.clientY - dragRef.current.lastY
        dragRef.current.lastX = e.clientX
        dragRef.current.lastY = e.clientY

        const sensitivity = 0.004
        inputRef.current.camOrbitYaw = THREE.MathUtils.clamp(
          inputRef.current.camOrbitYaw - dx * sensitivity,
          -1.6,
          1.6
        )
        inputRef.current.camOrbitPitch = THREE.MathUtils.clamp(
          inputRef.current.camOrbitPitch + dy * sensitivity,
          -0.2,
          0.62
        )
      }}
      onPointerUp={(e) => {
        if (mouseFlight) {
          inputRef.current.fire = false
          return
        }
        const wasQuickClick = dragRef.current.active && !dragRef.current.moved && e.button === 0
        dragRef.current.active = false
        if (wasQuickClick && !activePanelId && !isPaused && !introMode) {
          inputRef.current.fire = true
          if (firePulseTimerRef.current) window.clearTimeout(firePulseTimerRef.current)
          firePulseTimerRef.current = window.setTimeout(() => {
            inputRef.current.fire = false
          }, 120)
        }
      }}
      onPointerCancel={() => {
        dragRef.current.active = false
        inputRef.current.fire = false
      }}
    >
      <Canvas
        shadows={quality !== 'low' ? { type: THREE.PCFSoftShadowMap } : false}
        dpr={dpr}
        camera={{ fov: 50, near: 0.25, far: 260, position: [0, 6, 14] }}
        gl={{
          antialias: quality !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#98A795')
          onSceneReady()
        }}
      >
        <fogExp2 attach="fog" args={['#98A795', 0.0076]} />

        <ambientLight intensity={0.28} color="#DCE6E0" />
        <hemisphereLight args={['#B8C9C3', '#554A3B', 0.85]} />

        <SunLight quality={quality} shipPoseRef={shipPoseRef} />
        <PerfProbe perfRef={perfRef} />

        <directionalLight position={[-38, 20, 42]} intensity={0.62} color="#8FAAB5" />

        <Environment resolution={64} frames={1}>
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#D6A66B"
            position={[24, 16, -20]}
            scale={14}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#A8C4CA"
            position={[-20, 14, 18]}
            scale={[24, 10, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            color="#554A3B"
            position={[0, -10, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[40, 40, 1]}
          />
        </Environment>

        <ForestTerrain quality={quality} reducedMotion={reducedMotion} />
        <ProceduralForest quality={quality} reducedMotion={reducedMotion} />
        <AtmosphereEffects quality={quality} reducedMotion={reducedMotion} />

        <WorldDestinations
          nearestLocationId={nearestLocationId}
          activePanelId={activePanelId}
          reducedMotion={reducedMotion}
          introMode={introMode}
          onSelectLocation={onInteractRequest}
        />

        <ShipController
          inputRef={inputRef}
          shipPoseRef={shipPoseRef}
          warpTargetRef={warpTargetRef}
          landToggleRef={landToggleRef}
          shakeRef={shakeRef}
          quality={quality}
          mouseFlight={mouseFlight}
          isFrozen={Boolean(activePanelId) || isPaused}
          introMode={introMode}
          introProgress={introProgress}
          reducedMotion={reducedMotion}
          onTelemetry={onTelemetry}
          onInteractRequest={onInteractRequest}
        />

        <AerialCombat
          inputRef={inputRef}
          shipPoseRef={shipPoseRef}
          radarRef={radarRef}
          shakeRef={shakeRef}
          isFrozen={Boolean(activePanelId) || isPaused}
          introMode={introMode}
          reducedMotion={reducedMotion}
          onCombatUpdate={onCombatUpdate}
        />
      </Canvas>
    </div>
  )
}
