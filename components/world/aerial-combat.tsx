'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WORLD_LOCATIONS, getTerrainHeight, seededRandom } from '@/lib/world-config'
import { audioEngine } from '@/lib/audio-engine'
import type { ShipInputState, ShipPose } from './ship-controller'

export interface CombatSnapshot {
  score: number
  destroyed: number
  wave: number
  remaining: number
  /** 0..100 — recharges automatically, never ends the run */
  shield: number
  shieldDown: boolean
  locked: boolean
  /** Increments on every confirmed drone hit (drives the reticle hit-marker) */
  hitSeq: number
  /** Increments every time an enemy bolt strikes RANGER-01 */
  damageSeq: number
}

export const INITIAL_COMBAT: CombatSnapshot = {
  score: 0,
  destroyed: 0,
  wave: 1,
  remaining: 8,
  shield: 100,
  shieldDown: false,
  locked: false,
  hitSeq: 0,
  damageSeq: 0,
}

/** Live drone positions shared with the DOM radar (mutated in place, no re-renders). */
export interface RadarFeed {
  drones: { x: number; y: number; z: number; active: boolean }[]
  lockIndex: number
}

export interface CameraShake {
  trauma: number
}

interface AerialCombatProps {
  inputRef: React.MutableRefObject<ShipInputState>
  shipPoseRef: React.MutableRefObject<ShipPose>
  radarRef: React.MutableRefObject<RadarFeed>
  shakeRef: React.MutableRefObject<CameraShake>
  isFrozen: boolean
  introMode: boolean
  reducedMotion: boolean
  onCombatUpdate: (snap: CombatSnapshot) => void
}

interface DroneState {
  active: boolean
  orbitRadius: number
  orbitSpeed: number
  angle: number
  baseAlt: number
  bobPhase: number
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  respawnTimer: number
  evade: number
  fireTimer: number
  charging: boolean
}

interface BoltState {
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
  yaw: number
  pitch: number
}

interface SparkState {
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
}

const DRONE_COUNT = 8
const BOLT_POOL = 24
const ENEMY_BOLT_POOL = 10
const SPARK_POOL = 72
const FIRE_COOLDOWN = 0.17
const BOLT_SPEED = 78

const LOCK_RANGE = 95
const LOCK_COS = Math.cos(THREE.MathUtils.degToRad(20))
const LOCK_KEEP_COS = Math.cos(THREE.MathUtils.degToRad(28))
const AIM_ASSIST = 0.65

const ENEMY_RANGE = 55
const ENEMY_BOLT_SPEED = 15
const ENEMY_CHARGE_TIME = 0.75
const ENEMY_MAX_IN_FLIGHT = 3
const SHIELD_HIT = 25
const SHIELD_REGEN_DELAY = 2.5
const SHIELD_REGEN_RATE = 18
const SHIELD_REBOOT_TIME = 3.5

function nextFireDelay(rand: () => number, wave: number) {
  return Math.max(2.2, (3.8 + rand() * 3.2) / (1 + (wave - 1) * 0.12))
}

export function AerialCombat({
  inputRef,
  shipPoseRef,
  radarRef,
  shakeRef,
  isFrozen,
  introMode,
  reducedMotion,
  onCombatUpdate,
}: AerialCombatProps) {
  const droneBodyRef = useRef<THREE.InstancedMesh>(null)
  const droneRingRef = useRef<THREE.InstancedMesh>(null)
  const chargeGlowRef = useRef<THREE.InstancedMesh>(null)
  const boltMeshRef = useRef<THREE.InstancedMesh>(null)
  const enemyBoltMeshRef = useRef<THREE.InstancedMesh>(null)
  const sparkMeshRef = useRef<THREE.InstancedMesh>(null)
  const lockDiamondRef = useRef<THREE.Mesh>(null)
  const leadPipRef = useRef<THREE.Mesh>(null)

  const combatRef = useRef({
    score: 0,
    destroyed: 0,
    wave: 1,
    fireTimer: 0,
    boltCursor: 0,
    enemyCursor: 0,
    sparkCursor: 0,
    waveClearTimer: 0,
    lockIndex: -1,
    lockAge: 0,
    shield: 100,
    shieldDown: false,
    shieldRebootTimer: 0,
    sinceHit: 99,
    lastEmittedShield: 100,
    shieldEmitTimer: 0,
    enemyGlobalCooldown: 2.5,
    hitSeq: 0,
    damageSeq: 0,
  })

  const dronesRef = useRef<DroneState[]>([])
  const boltsRef = useRef<BoltState[]>([])
  const enemyBoltsRef = useRef<SparkState[]>([])
  const sparksRef = useRef<SparkState[]>([])
  const randRef = useRef<() => number>(seededRandom(9157))

  // Initialize deterministic aerial drone patrols across varied altitudes (7m..24m)
  useEffect(() => {
    const rand = seededRandom(7731)
    const drones: DroneState[] = []
    for (let i = 0; i < DRONE_COUNT; i++) {
      const angle = (i / DRONE_COUNT) * Math.PI * 2 + rand() * 0.4
      const orbitRadius = 20 + (i % 3) * 14 + rand() * 8
      const baseAlt = 8 + (i % 4) * 4.2 + rand() * 2.5
      const x = Math.cos(angle) * orbitRadius
      const z = Math.sin(angle) * orbitRadius
      drones.push({
        active: true,
        orbitRadius,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.22 + rand() * 0.16),
        angle,
        baseAlt,
        bobPhase: rand() * Math.PI * 2,
        x,
        y: getTerrainHeight(x, z) + baseAlt,
        z,
        vx: 0,
        vy: 0,
        vz: 0,
        respawnTimer: 0,
        evade: 0,
        fireTimer: 3 + rand() * 4,
        charging: false,
      })
    }
    dronesRef.current = drones
    radarRef.current.drones = drones.map((d) => ({ x: d.x, y: d.y, z: d.z, active: true }))
    radarRef.current.lockIndex = -1

    const emptyParticle = () => ({ active: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0 })
    boltsRef.current = Array.from({ length: BOLT_POOL }, () => ({ ...emptyParticle(), yaw: 0, pitch: 0 }))
    enemyBoltsRef.current = Array.from({ length: ENEMY_BOLT_POOL }, emptyParticle)
    sparksRef.current = Array.from({ length: SPARK_POOL }, emptyParticle)
  }, [radarRef])

  const geometries = useMemo(() => {
    const droneBody = new THREE.OctahedronGeometry(0.85, 0)
    const droneRing = new THREE.TorusGeometry(1.35, 0.085, 6, 18)
    const chargeGlow = new THREE.SphereGeometry(0.62, 12, 10)
    const bolt = new THREE.CylinderGeometry(0.065, 0.065, 1.9, 6)
    bolt.rotateX(Math.PI / 2)
    const enemyBolt = new THREE.SphereGeometry(0.3, 10, 8)
    const spark = new THREE.OctahedronGeometry(0.2, 0)
    // 4-segment ring = diamond outline
    const lockDiamond = new THREE.RingGeometry(2.05, 2.25, 4, 1)
    const leadPip = new THREE.RingGeometry(0.32, 0.44, 20, 1)
    return { droneBody, droneRing, chargeGlow, bolt, enemyBolt, spark, lockDiamond, leadPip }
  }, [])

  const materials = useMemo(() => {
    const droneBody = new THREE.MeshStandardMaterial({
      color: '#2A2226',
      emissive: '#E05252',
      emissiveIntensity: 0.9,
      roughness: 0.35,
      metalness: 0.72,
    })
    const droneRing = new THREE.MeshStandardMaterial({
      color: '#D6A66B',
      emissive: '#D6A66B',
      emissiveIntensity: 0.7,
      roughness: 0.3,
      metalness: 0.8,
    })
    const chargeGlow = new THREE.MeshBasicMaterial({
      color: '#FF9A66',
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      toneMapped: false,
    })
    const bolt = new THREE.MeshBasicMaterial({ color: '#8BDCCB' })
    const enemyBolt = new THREE.MeshBasicMaterial({ color: '#FF7A4D', toneMapped: false })
    const spark = new THREE.MeshBasicMaterial({ color: '#FFB870' })
    const lock = new THREE.MeshBasicMaterial({
      color: '#D6A66B',
      transparent: true,
      opacity: 0.95,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    })
    const lead = new THREE.MeshBasicMaterial({
      color: '#8BDCCB',
      transparent: true,
      opacity: 0.9,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    })
    return { droneBody, droneRing, chargeGlow, bolt, enemyBolt, spark, lock, lead }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [geometries, materials])

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const c = combatRef.current
    const pose = shipPoseRef.current
    const drones = dronesRef.current
    const bolts = boltsRef.current
    const enemyBolts = enemyBoltsRef.current
    const sparks = sparksRef.current
    const rand = randRef.current
    const shake = shakeRef.current

    if (drones.length === 0) return

    const emit = () => {
      onCombatUpdate({
        score: c.score,
        destroyed: c.destroyed,
        wave: c.wave,
        remaining: drones.filter((dr) => dr.active).length,
        shield: Math.round(c.shield),
        shieldDown: c.shieldDown,
        locked: c.lockIndex >= 0,
        hitSeq: c.hitSeq,
        damageSeq: c.damageSeq,
      })
      c.lastEmittedShield = Math.round(c.shield)
    }

    const spawnBurst = (x: number, y: number, z: number, count: number, speed: number, life: number) => {
      for (let k = 0; k < count; k++) {
        const sp = sparks[c.sparkCursor]
        c.sparkCursor = (c.sparkCursor + 1) % SPARK_POOL
        sp.active = true
        sp.x = x
        sp.y = y
        sp.z = z
        const theta = (k / count) * Math.PI * 2
        const elev = ((k % 3) - 1) * 0.65
        const spd = speed + (k % 4) * 2.5
        sp.vx = Math.cos(theta) * spd
        sp.vy = elev * spd
        sp.vz = Math.sin(theta) * spd
        sp.life = life
      }
    }

    const active = !isFrozen && !introMode
    c.fireTimer = Math.max(0, c.fireTimer - dt)

    // Ship nose vector
    const cosPitch = Math.cos(pose.pitch)
    const fwdX = -Math.sin(pose.yaw) * cosPitch
    const fwdY = Math.sin(pose.pitch)
    const fwdZ = -Math.cos(pose.yaw) * cosPitch

    // 1. Update drones (patrol orbit + evasive jinking when targeted) & wave respawn
    let activeCount = 0
    for (let i = 0; i < drones.length; i++) {
      const d = drones[i]
      if (!d.active && d.respawnTimer > 0) {
        d.respawnTimer -= dt
        if (d.respawnTimer <= 0) {
          d.active = true
          d.angle += Math.PI * 0.65
          d.fireTimer = nextFireDelay(rand, c.wave)
          d.charging = false
        }
      }
      if (!d.active) continue
      activeCount++

      const distToShip = Math.hypot(d.x - pose.x, d.y - pose.y, d.z - pose.z)
      const evadeTarget = c.lockIndex === i && distToShip < 80 && !reducedMotion ? 1 : 0
      d.evade += (evadeTarget - d.evade) * Math.min(1, dt * 2.5)

      const px = d.x
      const py = d.y
      const pz = d.z
      if (!isFrozen && !reducedMotion) {
        d.angle += d.orbitSpeed * dt * (1 + (c.wave - 1) * 0.12) * (1 + d.evade * 0.7)
      }
      const r = d.orbitRadius + Math.sin(t * 2.3 + d.bobPhase) * 3.2 * d.evade
      d.x = Math.cos(d.angle) * r
      d.z = Math.sin(d.angle) * r
      const gY = getTerrainHeight(d.x, d.z)
      const bob = reducedMotion ? 0 : Math.sin(t * 1.8 + d.bobPhase) * 1.5
      d.y = gY + d.baseAlt + bob + Math.sin(t * 3.1 + d.bobPhase * 1.7) * 2.4 * d.evade
      if (dt > 0) {
        d.vx = (d.x - px) / dt
        d.vy = (d.y - py) / dt
        d.vz = (d.z - pz) / dt
      }
    }

    // Wave completion
    if (activeCount === 0) {
      c.waveClearTimer += dt
      if (c.waveClearTimer >= 1.2) {
        c.waveClearTimer = 0
        c.wave += 1
        drones.forEach((d, idx) => {
          d.active = true
          d.angle += idx * 0.5
          d.respawnTimer = 0
          d.fireTimer = nextFireDelay(rand, c.wave) + idx * 0.4
          d.charging = false
        })
        emit()
      }
    }

    // 2. Target lock-on: nearest drone inside a cone ahead of the nose (with hysteresis)
    const coneCos = (i: number) => {
      const d = drones[i]
      if (!d.active) return -2
      const dx = d.x - pose.x
      const dy = d.y - pose.y
      const dz = d.z - pose.z
      const dist = Math.hypot(dx, dy, dz)
      if (dist > LOCK_RANGE || dist < 0.001) return -2
      return (dx * fwdX + dy * fwdY + dz * fwdZ) / dist
    }
    let lockIndex = -1
    if (active && !pose.landed) {
      // Keep the current lock while it stays inside the wider cone
      if (c.lockIndex >= 0 && coneCos(c.lockIndex) > LOCK_KEEP_COS) {
        lockIndex = c.lockIndex
      } else {
        let bestCos = LOCK_COS
        for (let i = 0; i < drones.length; i++) {
          const cosA = coneCos(i)
          if (cosA > bestCos) {
            bestCos = cosA
            lockIndex = i
          }
        }
      }
    }
    if (lockIndex !== c.lockIndex) {
      const wasLocked = c.lockIndex >= 0
      c.lockIndex = lockIndex
      c.lockAge = 0
      if (lockIndex >= 0) audioEngine.playLockOn()
      if (wasLocked !== lockIndex >= 0) emit()
    } else {
      c.lockAge += dt
    }

    // Lead point for the locked drone
    let leadX = 0
    let leadY = 0
    let leadZ = 0
    if (c.lockIndex >= 0) {
      const d = drones[c.lockIndex]
      const dist = Math.hypot(d.x - pose.x, d.y - pose.y, d.z - pose.z)
      const tof = dist / BOLT_SPEED
      leadX = d.x + d.vx * tof
      leadY = d.y + d.vy * tof
      leadZ = d.z + d.vz * tof
    }

    // 3. Fire twin plasma bolts (with gentle aim-assist toward the lead point)
    if (active && inputRef.current.fire && c.fireTimer <= 0) {
      c.fireTimer = FIRE_COOLDOWN
      audioEngine.playLaser()

      const rightX = Math.cos(pose.yaw)
      const rightZ = -Math.sin(pose.yaw)

      for (const side of [-0.95, 0.95]) {
        const b = bolts[c.boltCursor]
        c.boltCursor = (c.boltCursor + 1) % BOLT_POOL
        b.active = true
        b.x = pose.x + rightX * side + fwdX * 1.4
        b.y = pose.y + 0.08 + fwdY * 1.4
        b.z = pose.z + rightZ * side + fwdZ * 1.4

        let dx = fwdX
        let dy = fwdY
        let dz = fwdZ
        if (c.lockIndex >= 0) {
          const lx = leadX - b.x
          const ly = leadY - b.y
          const lz = leadZ - b.z
          const ll = Math.hypot(lx, ly, lz) || 1
          dx = fwdX * (1 - AIM_ASSIST) + (lx / ll) * AIM_ASSIST
          dy = fwdY * (1 - AIM_ASSIST) + (ly / ll) * AIM_ASSIST
          dz = fwdZ * (1 - AIM_ASSIST) + (lz / ll) * AIM_ASSIST
          const dl = Math.hypot(dx, dy, dz) || 1
          dx /= dl
          dy /= dl
          dz /= dl
        }
        b.vx = dx * BOLT_SPEED
        b.vy = dy * BOLT_SPEED
        b.vz = dz * BOLT_SPEED
        b.life = 1.6
        b.yaw = Math.atan2(-dx, -dz)
        b.pitch = Math.asin(THREE.MathUtils.clamp(dy, -1, 1))
      }
    }

    // 4. Player bolts vs drones
    for (let i = 0; i < bolts.length; i++) {
      const b = bolts[i]
      if (!b.active) continue
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.z += b.vz * dt
      b.life -= dt

      if (b.life <= 0 || b.y < getTerrainHeight(b.x, b.z)) {
        b.active = false
        continue
      }

      for (let j = 0; j < drones.length; j++) {
        const d = drones[j]
        if (!d.active) continue
        if (Math.hypot(b.x - d.x, b.y - d.y, b.z - d.z) < 2.2) {
          b.active = false
          d.active = false
          d.charging = false
          d.respawnTimer = 7.5
          c.destroyed += 1
          c.score += 100 * c.wave
          c.hitSeq += 1
          audioEngine.playExplosion()
          spawnBurst(d.x, d.y, d.z, 12, 7, 0.55)

          const distToShip = Math.hypot(d.x - pose.x, d.y - pose.y, d.z - pose.z)
          shake.trauma = Math.min(1, shake.trauma + 0.5 * THREE.MathUtils.clamp(1 - distToShip / 70, 0.2, 1))

          if (j === c.lockIndex) c.lockIndex = -1
          if (!drones.some((dr) => dr.active)) audioEngine.playWaveClear()
          emit()
          break
        }
      }
    }

    // 5. Drones fire back: telegraphed charge, then a slow plasma bolt
    c.enemyGlobalCooldown = Math.max(0, c.enemyGlobalCooldown - dt)
    let inSafeZone = pose.landed
    if (!inSafeZone) {
      for (const loc of WORLD_LOCATIONS) {
        if (Math.hypot(pose.x - loc.position[0], pose.z - loc.position[1]) < loc.interactRadius + 5) {
          inSafeZone = true
          break
        }
      }
    }
    if (active) {
      let inFlight = 0
      for (const eb of enemyBolts) if (eb.active) inFlight++

      for (let i = 0; i < drones.length; i++) {
        const d = drones[i]
        if (!d.active) continue
        const dist = Math.hypot(d.x - pose.x, d.y - pose.y, d.z - pose.z)
        const canEngage = !inSafeZone && dist < ENEMY_RANGE

        if (!canEngage) {
          if (d.charging) {
            d.charging = false
            d.fireTimer = 1.5 + rand() * 1.5
          }
          continue
        }

        d.fireTimer -= dt
        if (!d.charging && d.fireTimer <= ENEMY_CHARGE_TIME) {
          if (c.enemyGlobalCooldown > 0 || inFlight >= ENEMY_MAX_IN_FLIGHT) {
            d.fireTimer = ENEMY_CHARGE_TIME + 0.4 + rand()
            continue
          }
          d.charging = true
          c.enemyGlobalCooldown = 1.1
        }
        if (d.charging && d.fireTimer <= 0) {
          d.charging = false
          d.fireTimer = nextFireDelay(rand, c.wave)
          const eb = enemyBolts[c.enemyCursor]
          c.enemyCursor = (c.enemyCursor + 1) % ENEMY_BOLT_POOL
          const dx = pose.x - d.x
          const dy = pose.y - d.y
          const dz = pose.z - d.z
          const dl = Math.hypot(dx, dy, dz) || 1
          eb.active = true
          eb.x = d.x
          eb.y = d.y
          eb.z = d.z
          eb.vx = (dx / dl) * ENEMY_BOLT_SPEED
          eb.vy = (dy / dl) * ENEMY_BOLT_SPEED
          eb.vz = (dz / dl) * ENEMY_BOLT_SPEED
          eb.life = 4.5
          inFlight++
        }
      }

      // Enemy bolts vs RANGER-01's shield
      for (let i = 0; i < enemyBolts.length; i++) {
        const eb = enemyBolts[i]
        if (!eb.active) continue
        eb.x += eb.vx * dt
        eb.y += eb.vy * dt
        eb.z += eb.vz * dt
        eb.life -= dt
        if (eb.life <= 0 || eb.y < getTerrainHeight(eb.x, eb.z)) {
          eb.active = false
          continue
        }
        if (Math.hypot(eb.x - pose.x, eb.y - pose.y, eb.z - pose.z) < 1.9) {
          eb.active = false
          spawnBurst(eb.x, eb.y, eb.z, 6, 3.5, 0.35)
          shake.trauma = Math.min(1, shake.trauma + (c.shieldDown ? 0.25 : 0.55))
          c.sinceHit = 0
          if (!c.shieldDown) {
            c.shield = Math.max(0, c.shield - SHIELD_HIT)
            if (c.shield <= 0) {
              c.shieldDown = true
              c.shieldRebootTimer = SHIELD_REBOOT_TIME
            }
            audioEngine.playShieldHit(c.shieldDown)
          }
          c.damageSeq += 1
          emit()
        }
      }

      // Shield regeneration / reboot
      c.sinceHit += dt
      if (c.shieldDown) {
        c.shieldRebootTimer -= dt
        if (c.shieldRebootTimer <= 0) {
          c.shieldDown = false
          c.shield = 100
          audioEngine.playShieldRestore()
          emit()
        }
      } else if (c.shield < 100 && c.sinceHit > SHIELD_REGEN_DELAY) {
        c.shield = Math.min(100, c.shield + SHIELD_REGEN_RATE * dt)
        c.shieldEmitTimer += dt
        if (c.shieldEmitTimer > 0.2 || c.shield >= 100) {
          c.shieldEmitTimer = 0
          if (Math.round(c.shield) !== c.lastEmittedShield) emit()
        }
      }
    }

    // 6. Explosion sparks
    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i]
      if (!sp.active) continue
      sp.x += sp.vx * dt
      sp.y += sp.vy * dt
      sp.z += sp.vz * dt
      sp.vy -= 9.5 * dt
      sp.life -= dt
      if (sp.life <= 0) sp.active = false
    }

    // 7. Radar feed (mutated in place)
    const feed = radarRef.current
    for (let i = 0; i < drones.length; i++) {
      const blip = feed.drones[i]
      if (!blip) continue
      blip.x = drones[i].x
      blip.y = drones[i].y
      blip.z = drones[i].z
      blip.active = drones[i].active
    }
    feed.lockIndex = c.lockIndex

    // 8. Sync InstancedMesh transforms
    const hide = (mesh: THREE.InstancedMesh, i: number) => {
      dummy.position.set(0, -999, 0)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.set(0.001, 0.001, 0.001)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }

    if (droneBodyRef.current && droneRingRef.current && chargeGlowRef.current) {
      for (let i = 0; i < drones.length; i++) {
        const d = drones[i]
        if (!d.active) {
          hide(droneBodyRef.current, i)
          hide(droneRingRef.current, i)
          hide(chargeGlowRef.current, i)
          continue
        }
        dummy.position.set(d.x, d.y, d.z)
        dummy.rotation.set(t * 0.8 + i, t * 1.4, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        droneBodyRef.current.setMatrixAt(i, dummy.matrix)

        // Ring banks hard while the drone is jinking
        const bank = d.evade * Math.sin(t * 3.4 + i) * 0.75
        dummy.rotation.set(Math.PI / 2 + Math.sin(t * 2 + i) * 0.35 + bank, t * 2.1, i + bank)
        dummy.updateMatrix()
        droneRingRef.current.setMatrixAt(i, dummy.matrix)

        if (d.charging) {
          const charge = 1 - Math.max(0, d.fireTimer) / ENEMY_CHARGE_TIME
          const flicker = 0.85 + Math.sin(t * 40) * 0.15
          const s = (0.5 + charge * 1.1) * flicker
          dummy.rotation.set(0, 0, 0)
          dummy.scale.set(s, s, s)
          dummy.updateMatrix()
          chargeGlowRef.current.setMatrixAt(i, dummy.matrix)
        } else {
          hide(chargeGlowRef.current, i)
        }
      }
      droneBodyRef.current.instanceMatrix.needsUpdate = true
      droneRingRef.current.instanceMatrix.needsUpdate = true
      chargeGlowRef.current.instanceMatrix.needsUpdate = true
    }

    if (boltMeshRef.current) {
      for (let i = 0; i < bolts.length; i++) {
        const b = bolts[i]
        if (!b.active) {
          hide(boltMeshRef.current, i)
          continue
        }
        dummy.position.set(b.x, b.y, b.z)
        dummy.rotation.set(b.pitch, b.yaw, 0, 'YXZ')
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        boltMeshRef.current.setMatrixAt(i, dummy.matrix)
      }
      boltMeshRef.current.instanceMatrix.needsUpdate = true
    }

    if (enemyBoltMeshRef.current) {
      for (let i = 0; i < enemyBolts.length; i++) {
        const eb = enemyBolts[i]
        if (!eb.active) {
          hide(enemyBoltMeshRef.current, i)
          continue
        }
        const s = 1 + Math.sin(t * 18 + i) * 0.18
        dummy.position.set(eb.x, eb.y, eb.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(s, s, s)
        dummy.updateMatrix()
        enemyBoltMeshRef.current.setMatrixAt(i, dummy.matrix)
      }
      enemyBoltMeshRef.current.instanceMatrix.needsUpdate = true
    }

    if (sparkMeshRef.current) {
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i]
        if (!sp.active) {
          hide(sparkMeshRef.current, i)
          continue
        }
        const s = Math.max(0.1, sp.life * 2.2)
        dummy.position.set(sp.x, sp.y, sp.z)
        dummy.rotation.set(t * 4 + i, t * 3, 0)
        dummy.scale.set(s, s, s)
        dummy.updateMatrix()
        sparkMeshRef.current.setMatrixAt(i, dummy.matrix)
      }
      sparkMeshRef.current.instanceMatrix.needsUpdate = true
    }

    // 9. Billboarded lock diamond + lead pip
    const diamond = lockDiamondRef.current
    const pip = leadPipRef.current
    if (diamond && pip) {
      const showLock = c.lockIndex >= 0 && active && !pose.landed
      diamond.visible = showLock
      pip.visible = showLock
      if (showLock) {
        const d = drones[c.lockIndex]
        // Snap-in animation on acquisition, then a gentle pulse
        const acquire = Math.max(0, 1 - c.lockAge / 0.22)
        const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 6) * 0.04
        const s = (1 + acquire * 1.3) * pulse
        diamond.position.set(d.x, d.y, d.z)
        diamond.quaternion.copy(state.camera.quaternion)
        diamond.scale.set(s, s, s)
        pip.position.set(leadX, leadY, leadZ)
        pip.quaternion.copy(state.camera.quaternion)
      }
    }
  })

  return (
    <group name="AerialCombat">
      <instancedMesh
        ref={droneBodyRef}
        args={[geometries.droneBody, materials.droneBody, DRONE_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={droneRingRef}
        args={[geometries.droneRing, materials.droneRing, DRONE_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={chargeGlowRef}
        args={[geometries.chargeGlow, materials.chargeGlow, DRONE_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={boltMeshRef}
        args={[geometries.bolt, materials.bolt, BOLT_POOL]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={enemyBoltMeshRef}
        args={[geometries.enemyBolt, materials.enemyBolt, ENEMY_BOLT_POOL]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={sparkMeshRef}
        args={[geometries.spark, materials.spark, SPARK_POOL]}
        frustumCulled={false}
      />
      <mesh
        ref={lockDiamondRef}
        geometry={geometries.lockDiamond}
        material={materials.lock}
        renderOrder={10}
        visible={false}
        frustumCulled={false}
      />
      <mesh
        ref={leadPipRef}
        geometry={geometries.leadPip}
        material={materials.lead}
        renderOrder={10}
        visible={false}
        frustumCulled={false}
      />
    </group>
  )
}
