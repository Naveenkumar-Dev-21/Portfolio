'use client'

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  WORLD_COLLIDERS,
  WORLD_LOCATIONS,
  WORLD_PLAY_RADIUS,
  WorldLocation,
  getTerrainHeight,
} from '@/lib/world-config'
import { audioEngine } from '@/lib/audio-engine'
import { RangerShip } from './ranger-ship'
import { TouchdownDust } from './touchdown-dust'
import type { CameraShake } from './aerial-combat'

export interface ShipInputState {
  forward: boolean
  backward: boolean
  left: boolean
  right: boolean
  pitchUp: boolean
  pitchDown: boolean
  boost: boolean
  fire: boolean
  joyX: number // -1..1 turn/bank
  joyY: number // -1..1 pitch (or forward on ground)
  mobileThrottle: boolean
  mouseSteerYaw: number // -1..1 when mouse flight active
  mouseSteerPitch: number // -1..1 when mouse flight active
  camOrbitYaw: number
  camOrbitPitch: number
}

export interface ShipPose {
  x: number
  y: number
  z: number
  yaw: number
  pitch: number
  roll: number
  landed: boolean
}

export interface TelemetrySnapshot {
  speed: number
  altitude: number
  verticalSpeed: number
  pitchDeg: number
  rollDeg: number
  boostEnergy: number
  landed: boolean
  nearestLocation: WorldLocation | null
  shipX: number
  shipZ: number
  autopilot: boolean
}

interface ShipControllerProps {
  inputRef: React.MutableRefObject<ShipInputState>
  shipPoseRef: React.MutableRefObject<ShipPose>
  warpTargetRef: React.MutableRefObject<WorldLocation | null>
  landToggleRef: React.MutableRefObject<boolean>
  shakeRef: React.MutableRefObject<CameraShake>
  quality: 'high' | 'medium' | 'low'
  mouseFlight: boolean
  isFrozen: boolean
  introMode: boolean
  introProgress: number // 0..1
  reducedMotion: boolean
  onTelemetry: (snap: TelemetrySnapshot) => void
  onInteractRequest: (loc: WorldLocation) => void
}

const MIN_CLEARANCE = 1.35
const MAX_CEILING = 46.0
const LANDED_HEIGHT = 0.72
const MAX_CRUISE_SPEED = 22.0
const MAX_BOOST_SPEED = 36.0
const THRUST_ACCEL = 26.0
const AIR_DRAG = 1.45
const PITCH_ACCEL = 3.6
const PITCH_DRAG = 5.4
const TURN_ACCEL = 3.4
const TURN_DRAG = 5.0

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function lerpAngle(a: number, b: number, t: number) {
  let d = (b - a) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * t
}

function bezier(out: THREE.Vector3, p0: THREE.Vector3, p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, u: number) {
  const iu = 1 - u
  const a = iu * iu * iu
  const b = 3 * iu * iu * u
  const c = 3 * iu * u * u
  const d = u * u * u
  return out.set(
    p0.x * a + p1.x * b + p2.x * c + p3.x * d,
    p0.y * a + p1.y * b + p2.y * c + p3.y * d,
    p0.z * a + p1.z * b + p2.z * c + p3.z * d
  )
}

export function ShipController({
  inputRef,
  shipPoseRef,
  warpTargetRef,
  landToggleRef,
  shakeRef,
  quality,
  mouseFlight,
  isFrozen,
  introMode,
  introProgress,
  reducedMotion,
  onTelemetry,
  onInteractRequest,
}: ShipControllerProps) {
  const shipRef = useRef<THREE.Group>(null)

  const stateRef = useRef({
    x: 0,
    y: getTerrainHeight(0, 0) + LANDED_HEIGHT,
    z: 2.0,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    yawVel: 0,
    pitch: 0,
    pitchVel: 0,
    roll: 0,
    landed: true,
    landingProgress: 1, // 1 = landed, 0 = airborne
    boostEnergy: 100,
    wasBoosting: false,
    camPos: new THREE.Vector3(0, 5.5, 13.5),
    camLook: new THREE.Vector3(0, 1.5, 0),
    telemetryTimer: 0,
    lowEnergyWarned: false,
  })

  // Cinematic quick-jump autopilot (curved fly-in instead of a teleport)
  const autopilotRef = useRef({
    active: false,
    t: 0,
    dur: 1.2,
    p0: new THREE.Vector3(),
    p1: new THREE.Vector3(),
    p2: new THREE.Vector3(),
    p3: new THREE.Vector3(),
    tmp: new THREE.Vector3(),
    tmp2: new THREE.Vector3(),
  })

  const throttleRef = useRef(0)
  const boostingRef = useRef(false)
  const landingProgressRef = useRef(1)
  const nearestRef = useRef<WorldLocation | null>(WORLD_LOCATIONS[0])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isFrozen || introMode) return
      const key = e.key.toLowerCase()
      if (key === 'e') {
        if (nearestRef.current) {
          audioEngine.playInteract()
          onInteractRequest(nearestRef.current)
        } else {
          landToggleRef.current = true
        }
      } else if (key === 'l') {
        landToggleRef.current = true
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFrozen, introMode, onInteractRequest, landToggleRef])

  useFrame((frameState, delta) => {
    const cam = frameState.camera
    const dt = Math.min(delta, 0.05)
    const s = stateRef.current
    const input = inputRef.current

    // 1. Cinematic Intro autopilot
    if (introMode) {
      const t = Math.min(1, Math.max(0, introProgress))
      const startY = 18.0
      const endY = getTerrainHeight(0, 2.0) + LANDED_HEIGHT
      const ease = 1 - Math.pow(1 - t, 3)

      s.x = 0
      s.z = THREE.MathUtils.lerp(22, 2.0, ease)
      s.y = THREE.MathUtils.lerp(startY, endY, ease)
      s.yaw = 0
      s.pitch = THREE.MathUtils.lerp(-0.22, 0, ease)
      s.roll = 0
      s.landed = t > 0.85
      s.landingProgress = t > 0.65 ? (t - 0.65) / 0.35 : 0
      landingProgressRef.current = s.landingProgress
      throttleRef.current = 1 - ease * 0.7
      boostingRef.current = false

      if (shipRef.current) {
        shipRef.current.position.set(s.x, s.y, s.z)
        shipRef.current.rotation.set(s.pitch, s.yaw, s.roll, 'YXZ')
      }
      shipPoseRef.current = { x: s.x, y: s.y, z: s.z, yaw: s.yaw, pitch: s.pitch, roll: s.roll, landed: s.landed }

      const camAngle = THREE.MathUtils.lerp(-0.85, 0.25, ease)
      const camDist = THREE.MathUtils.lerp(14.5, 11.2, ease)
      const camY = s.y + THREE.MathUtils.lerp(3.6, 4.35, ease)
      s.camPos.set(s.x + Math.sin(camAngle) * camDist, camY, s.z + Math.cos(camAngle) * camDist)
      s.camLook.set(s.x, s.y + 0.5, s.z - 0.5)
      cam.position.copy(s.camPos)
      cam.lookAt(s.camLook)
      return
    }

    // 2. Quick-jump station warp -> curved autopilot fly-in (instant jump under reduced motion)
    const ap = autopilotRef.current
    if (warpTargetRef.current) {
      const target = warpTargetRef.current
      warpTargetRef.current = null
      const offsetDist = target.id === 'landing' ? 1.5 : 3.6
      const endX = target.position[0]
      const endZ = target.position[1] + offsetDist
      const endY = getTerrainHeight(endX, endZ) + 1.6
      const horiz = Math.hypot(endX - s.x, endZ - s.z)

      s.yawVel = 0
      s.pitchVel = 0
      s.landed = false
      input.camOrbitYaw = 0
      input.camOrbitPitch = 0

      if (reducedMotion || horiz < 4) {
        ap.active = false
        s.x = endX
        s.z = endZ
        s.y = endY
        s.vx = 0
        s.vy = 0
        s.vz = 0
        s.yaw = 0
        s.pitch = 0
        s.roll = 0
        s.landingProgress = 0
      } else {
        // Sample the straight-line ground profile so the arc clears the treeline
        let maxGround = -Infinity
        for (let k = 0; k <= 8; k++) {
          const f = k / 8
          maxGround = Math.max(maxGround, getTerrainHeight(s.x + (endX - s.x) * f, s.z + (endZ - s.z) * f))
        }
        const cruise = Math.max(s.y, endY, maxGround + 13) + THREE.MathUtils.clamp(horiz * 0.08, 1, 5)
        const dirX = (endX - s.x) / horiz
        const dirZ = (endZ - s.z) / horiz
        ap.p0.set(s.x, s.y, s.z)
        ap.p1.set(s.x + dirX * horiz * 0.3, cruise, s.z + dirZ * horiz * 0.3)
        // Final approach from the south so RANGER-01 arrives nose-on to the station
        ap.p2.set(endX, endY + (cruise - endY) * 0.8, endZ + Math.min(14, horiz * 0.35))
        ap.p3.set(endX, endY, endZ)
        ap.t = 0
        ap.dur = THREE.MathUtils.clamp(1.2 + horiz / 80, 1.2, 2.0)
        ap.active = true
        audioEngine.playBoost()
        shakeRef.current.trauma = Math.min(1, shakeRef.current.trauma + 0.2)
      }
    }

    // 3. Manual Land / Takeoff toggle (ignored mid-autopilot)
    if (landToggleRef.current && ap.active) landToggleRef.current = false
    if (landToggleRef.current) {
      landToggleRef.current = false
      if (!s.landed) {
        s.landed = true
        s.pitch = 0
        s.pitchVel = 0
        s.roll = 0
        s.vx *= 0.2
        s.vz *= 0.2
        s.vy = 0
      } else {
        s.landed = false
        s.vy = 4.5
        s.pitch = 0.18
      }
      audioEngine.playLandToggle(s.landed)
    }

    // 4. Gather 6-DoF flight inputs
    let throttleInput = 0
    let turnInput = 0
    let pitchInput = 0

    if (!isFrozen && !ap.active) {
      if (input.forward || input.mobileThrottle) throttleInput += 1
      if (input.backward) throttleInput -= 0.7

      if (input.left) turnInput += 1
      if (input.right) turnInput -= 1
      if (Math.abs(input.joyX) > 0.08) turnInput -= input.joyX

      if (input.pitchUp) pitchInput += 1
      if (input.pitchDown) pitchInput -= 1
      if (Math.abs(input.joyY) > 0.08) {
        if (s.landed) {
          throttleInput += Math.max(0, input.joyY)
        } else {
          pitchInput += input.joyY
        }
      }

      if (mouseFlight) {
        turnInput -= input.mouseSteerYaw * 1.15
        pitchInput += input.mouseSteerPitch * 1.15
      }
    }

    throttleInput = THREE.MathUtils.clamp(throttleInput, -1, 1)
    turnInput = THREE.MathUtils.clamp(turnInput, -1, 1)
    pitchInput = THREE.MathUtils.clamp(pitchInput, -1, 1)

    // Auto-takeoff if landed and pilot applies thrust or pulls up
    if (s.landed && !ap.active && (throttleInput > 0.1 || pitchInput > 0.15 || (input.boost && !isFrozen))) {
      s.landed = false
      s.vy = Math.max(s.vy, 3.8)
      s.pitch = 0.16
      audioEngine.playLandToggle(false)
    }

    // Boost logic
    const wantsBoost = !isFrozen && !ap.active && input.boost && !s.landed && s.boostEnergy > 4
    if (wantsBoost && !s.wasBoosting) {
      audioEngine.playBoost()
      shakeRef.current.trauma = Math.min(1, shakeRef.current.trauma + 0.3)
    }
    // Low-energy warning chirp when the pilot keeps holding boost on an empty tank
    if (!isFrozen && input.boost && !s.landed && s.boostEnergy <= 4 && !s.lowEnergyWarned) {
      s.lowEnergyWarned = true
      audioEngine.playLowEnergy()
    }
    if (s.boostEnergy > 40) s.lowEnergyWarned = false
    s.wasBoosting = wantsBoost
    boostingRef.current = wantsBoost

    if (wantsBoost) {
      s.boostEnergy = Math.max(0, s.boostEnergy - dt * 26)
      throttleInput = Math.max(throttleInput, 1.0)
    } else {
      s.boostEnergy = Math.min(100, s.boostEnergy + dt * 20)
    }

    // 5. Rotational flight dynamics (Pitch, Bank/Roll, Coordinated Yaw)
    if (!s.landed) {
      s.pitchVel += pitchInput * PITCH_ACCEL * dt
      s.pitchVel -= s.pitchVel * Math.min(1, PITCH_DRAG * dt)
      s.pitch = THREE.MathUtils.clamp(s.pitch + s.pitchVel * dt, -1.02, 1.02)

      // Gentle auto-leveling only when pilot is not commanding pitch & near slow hover
      const horizSpeed = Math.hypot(s.vx, s.vz)
      if (Math.abs(pitchInput) < 0.05 && horizSpeed < 3.5) {
        s.pitch = THREE.MathUtils.lerp(s.pitch, 0, Math.min(1, dt * 1.8))
      }

      // Bank roll follows turn input; roll induces smooth coordinated yaw
      const targetRoll = THREE.MathUtils.clamp(turnInput * 0.85, -0.92, 0.92)
      s.roll = THREE.MathUtils.lerp(s.roll, targetRoll, Math.min(1, dt * 5.8))

      s.yawVel += (turnInput * TURN_ACCEL + s.roll * 1.35) * dt
      s.yawVel -= s.yawVel * Math.min(1, TURN_DRAG * dt)
      s.yaw += s.yawVel * dt
    } else {
      s.pitch = THREE.MathUtils.lerp(s.pitch, 0, Math.min(1, dt * 8))
      s.roll = THREE.MathUtils.lerp(s.roll, 0, Math.min(1, dt * 8))
      s.yawVel *= Math.exp(-8 * dt)
    }

    // 6. True 3D thrust vector along RANGER-01's nose (Pitch + Yaw)
    const cosPitch = Math.cos(s.pitch)
    const fwdX = -Math.sin(s.yaw) * cosPitch
    const fwdY = Math.sin(s.pitch)
    const fwdZ = -Math.cos(s.yaw) * cosPitch

    const maxSpeed = wantsBoost ? MAX_BOOST_SPEED : MAX_CRUISE_SPEED
    const thrustAccel = wantsBoost ? THRUST_ACCEL * 1.6 : THRUST_ACCEL

    if (!s.landed) {
      s.vx += fwdX * throttleInput * thrustAccel * dt
      s.vy += fwdY * throttleInput * thrustAccel * dt
      s.vz += fwdZ * throttleInput * thrustAccel * dt

      // Subtle aerodynamic lift/glide: forward speed supports flight; slight sink only if stalling slowly
      const speed3D = Math.hypot(s.vx, s.vy, s.vz)
      if (speed3D < 3.5 && throttleInput <= 0) {
        s.vy -= 1.2 * dt
      }

      // Smooth air drag (preserves momentum & glide)
      const dragFactor = Math.exp(-AIR_DRAG * dt)
      s.vx *= dragFactor
      s.vy *= dragFactor
      s.vz *= dragFactor

      const newSpeed = Math.hypot(s.vx, s.vy, s.vz)
      if (newSpeed > maxSpeed) {
        const scale = maxSpeed / newSpeed
        s.vx *= scale
        s.vy *= scale
        s.vz *= scale
      }
    } else {
      s.vx *= Math.exp(-8 * dt)
      s.vy = 0
      s.vz *= Math.exp(-8 * dt)
    }

    if (!ap.active) {
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.z += s.vz * dt
    }

    // 6b. Autopilot: follow the Bezier arc, facing along the path
    if (ap.active) {
      ap.t += dt
      const lin = Math.min(1, ap.t / ap.dur)
      const u = easeInOutCubic(lin)
      const prevX = s.x
      const prevY = s.y
      const prevZ = s.z
      bezier(ap.tmp, ap.p0, ap.p1, ap.p2, ap.p3, u)
      bezier(ap.tmp2, ap.p0, ap.p1, ap.p2, ap.p3, Math.min(1, u + 0.02))
      s.x = ap.tmp.x
      s.y = ap.tmp.y
      s.z = ap.tmp.z

      const tx = ap.tmp2.x - ap.tmp.x
      const ty = ap.tmp2.y - ap.tmp.y
      const tz = ap.tmp2.z - ap.tmp.z
      const th = Math.hypot(tx, tz)
      const prevYaw = s.yaw
      const pathYaw = th > 0.0005 ? Math.atan2(-tx, -tz) : s.yaw
      const settle = THREE.MathUtils.smoothstep(lin, 0.78, 1)
      s.yaw = lerpAngle(s.yaw, lerpAngle(pathYaw, 0, settle), Math.min(1, dt * 7))
      const yawRate = dt > 0 ? (s.yaw - prevYaw) / dt : 0
      const targetPitch = THREE.MathUtils.clamp(Math.atan2(ty, Math.max(th, 0.0001)), -0.5, 0.5) * (1 - settle)
      s.pitch = THREE.MathUtils.lerp(s.pitch, targetPitch, Math.min(1, dt * 6))
      s.roll = THREE.MathUtils.lerp(s.roll, THREE.MathUtils.clamp(yawRate * 0.35, -0.7, 0.7), Math.min(1, dt * 6))

      if (dt > 0) {
        s.vx = (s.x - prevX) / dt
        s.vy = (s.y - prevY) / dt
        s.vz = (s.z - prevZ) / dt
      }
      s.landed = false

      if (lin >= 1) {
        ap.active = false
        s.vx = 0
        s.vy = 0
        s.vz = 0
        s.yawVel = 0
        s.pitchVel = 0
      }
    }

    // 7. World bounds, terrain floor cushion & building collisions
    const groundY = getTerrainHeight(s.x, s.z)

    if (s.y < groundY + 4.8 && !ap.active) {
      const shipRadius = 1.7
      for (const col of WORLD_COLLIDERS) {
        const dx = s.x - col.x
        const dz = s.z - col.z
        const minDist = col.radius + shipRadius
        const dist = Math.hypot(dx, dz)
        if (dist < minDist && dist > 0.0001) {
          const nx = dx / dist
          const nz = dz / dist
          s.x = col.x + nx * minDist
          s.z = col.z + nz * minDist
          const vn = s.vx * nx + s.vz * nz
          if (vn < 0) {
            s.vx -= vn * nx
            s.vz -= vn * nz
          }
        }
      }
    }

    const rFromOrigin = Math.hypot(s.x, s.z)
    if (rFromOrigin > WORLD_PLAY_RADIUS) {
      const nx = s.x / rFromOrigin
      const nz = s.z / rFromOrigin
      s.x = nx * WORLD_PLAY_RADIUS
      s.z = nz * WORLD_PLAY_RADIUS
      const vn = s.vx * nx + s.vz * nz
      if (vn > 0) {
        s.vx -= vn * nx
        s.vz -= vn * nz
      }
    }

    const targetLandProg = s.landed ? 1 : 0
    s.landingProgress = THREE.MathUtils.lerp(s.landingProgress, targetLandProg, Math.min(1, dt * 6.5))
    landingProgressRef.current = s.landingProgress

    const minY = groundY + THREE.MathUtils.lerp(MIN_CLEARANCE, LANDED_HEIGHT, s.landingProgress)
    if (s.landed) {
      s.y = THREE.MathUtils.lerp(s.y, minY, Math.min(1, dt * 8))
    } else {
      // Ground-effect cushion & automatic anti-crash flare
      if (s.y < minY) {
        s.y = minY
        if (s.vy < 0) s.vy = 0
        if (s.pitch < 0) s.pitch = THREE.MathUtils.lerp(s.pitch, 0.04, Math.min(1, dt * 10))
      }
      if (s.y > groundY + MAX_CEILING) {
        s.y = groundY + MAX_CEILING
        if (s.vy > 0) s.vy = 0
        if (s.pitch > 0) s.pitch = THREE.MathUtils.lerp(s.pitch, -0.02, Math.min(1, dt * 8))
      }
    }

    const totalSpeed = Math.hypot(s.vx, s.vy, s.vz)
    throttleRef.current = THREE.MathUtils.clamp(totalSpeed / MAX_CRUISE_SPEED, 0, 1.3)

    if (shipRef.current) {
      shipRef.current.position.set(s.x, s.y, s.z)
      shipRef.current.rotation.set(s.pitch, s.yaw, s.roll, 'YXZ')
    }

    shipPoseRef.current = {
      x: s.x,
      y: s.y,
      z: s.z,
      yaw: s.yaw,
      pitch: s.pitch,
      roll: s.roll,
      landed: s.landed,
    }

    const altAboveGround = Math.max(0, s.y - groundY)
    audioEngine.updateEngine(throttleRef.current, wantsBoost, s.landed, altAboveGround)

    // 8. Dynamic 3D chase camera with FOV surge & terrain/building clearance
    if (!mouseFlight && (Math.abs(throttleInput) > 0.2 || Math.abs(turnInput) > 0.2) && !isFrozen) {
      input.camOrbitYaw *= Math.exp(-1.15 * dt)
      input.camOrbitPitch *= Math.exp(-0.9 * dt)
    }

    const totalCamYaw = s.yaw + input.camOrbitYaw
    const camPitchFollow = s.pitch * 0.62 - input.camOrbitPitch
    const camDist = (wantsBoost ? 13.4 : 11.4) + (s.landed ? -1.0 : 0)

    const cosCamP = Math.cos(camPitchFollow)
    let desiredCamX = s.x + Math.sin(totalCamYaw) * cosCamP * camDist
    let desiredCamZ = s.z + Math.cos(totalCamYaw) * cosCamP * camDist
    let desiredCamY = s.y + 3.6 - Math.sin(camPitchFollow) * camDist * 0.85

    if (s.y < groundY + 5.5) {
      for (const col of WORLD_COLLIDERS) {
        const dx = desiredCamX - col.x
        const dz = desiredCamZ - col.z
        const minCamDist = col.radius + 1.35
        const d = Math.hypot(dx, dz)
        if (d < minCamDist && d > 0.001) {
          desiredCamX = col.x + (dx / d) * minCamDist
          desiredCamZ = col.z + (dz / d) * minCamDist
        }
      }
    }

    const terrainUnderCam = getTerrainHeight(desiredCamX, desiredCamZ)
    desiredCamY = Math.max(desiredCamY, terrainUnderCam + 2.0)

    const camLerp = reducedMotion ? 1 : 1 - Math.exp(-6.4 * dt)
    s.camPos.x = THREE.MathUtils.lerp(s.camPos.x, desiredCamX, camLerp)
    s.camPos.y = THREE.MathUtils.lerp(s.camPos.y, desiredCamY, camLerp)
    s.camPos.z = THREE.MathUtils.lerp(s.camPos.z, desiredCamZ, camLerp)

    const lookAheadX = s.x + fwdX * 6.5
    const lookAheadY = s.y + 0.9 + fwdY * 6.5
    const lookAheadZ = s.z + fwdZ * 6.5
    s.camLook.x = THREE.MathUtils.lerp(s.camLook.x, lookAheadX, camLerp * 1.2)
    s.camLook.y = THREE.MathUtils.lerp(s.camLook.y, lookAheadY, camLerp * 1.2)
    s.camLook.z = THREE.MathUtils.lerp(s.camLook.z, lookAheadZ, camLerp * 1.2)

    cam.position.copy(s.camPos)
    cam.lookAt(s.camLook)

    // Trauma-based micro camera shake (explosions, shield hits, boost); off under reduced motion
    const shake = shakeRef.current
    if (wantsBoost) shake.trauma = Math.max(shake.trauma, 0.16)
    if (shake.trauma > 0.001) {
      if (!reducedMotion) {
        const k = shake.trauma * shake.trauma
        const tt = frameState.clock.elapsedTime
        cam.position.x += (Math.sin(tt * 47.3) + Math.sin(tt * 31.1 + 1.3) * 0.5) * 0.42 * k
        cam.position.y += (Math.sin(tt * 53.7 + 2.1) + Math.sin(tt * 27.9) * 0.5) * 0.32 * k
        cam.position.z += Math.sin(tt * 41.9 + 0.7) * 0.3 * k
        cam.rotateZ(Math.sin(tt * 37.3 + 0.4) * 0.035 * k)
      }
      shake.trauma = Math.max(0, shake.trauma - dt * 1.6)
    }

    // Dynamic FOV kick during boost / high speed
    if (cam instanceof THREE.PerspectiveCamera) {
      const targetFov = wantsBoost ? 59 : 50 + Math.min(4, (totalSpeed / MAX_CRUISE_SPEED) * 4)
      if (Math.abs(cam.fov - targetFov) > 0.05) {
        cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, Math.min(1, dt * 6))
        cam.updateProjectionMatrix()
      }
    }

    // 9. Station proximity detection & HUD telemetry
    let closest: WorldLocation | null = null
    if (altAboveGround < 6.5) {
      let minD = Infinity
      for (const loc of WORLD_LOCATIONS) {
        const d = Math.hypot(s.x - loc.position[0], s.z - loc.position[1])
        if (d <= loc.interactRadius && d < minD) {
          minD = d
          closest = loc
        }
      }
    }
    nearestRef.current = closest

    s.telemetryTimer += dt
    if (s.telemetryTimer >= 0.07) {
      s.telemetryTimer = 0
      onTelemetry({
        speed: Math.round(totalSpeed * 10) / 10,
        altitude: Math.round(altAboveGround * 10) / 10,
        verticalSpeed: Math.round(s.vy * 10) / 10,
        pitchDeg: Math.round((s.pitch * 180) / Math.PI),
        rollDeg: Math.round((s.roll * 180) / Math.PI),
        boostEnergy: Math.round(s.boostEnergy),
        landed: s.landed,
        nearestLocation: closest,
        shipX: s.x,
        shipZ: s.z,
        autopilot: ap.active,
      })
    }
  })

  return (
    <>
      <RangerShip
        ref={shipRef}
        throttleRef={throttleRef}
        boostingRef={boostingRef}
        landingProgressRef={landingProgressRef}
        reducedMotion={reducedMotion}
      />
      <TouchdownDust shipPoseRef={shipPoseRef} quality={quality} reducedMotion={reducedMotion} />
    </>
  )
}
