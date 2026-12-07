'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  CREEK_WATER_LEVEL,
  WORLD_LOCATIONS,
  getCreekFactor,
  getTerrainHeight,
} from '@/lib/world-config'
import type { ShipPose } from './ship-controller'

interface TouchdownDustProps {
  shipPoseRef: React.MutableRefObject<ShipPose>
  quality: 'high' | 'medium' | 'low'
  reducedMotion: boolean
}

const WASH_HEIGHT = 3.4

const COL_SOIL = new THREE.Color('#8F7D62')
const COL_GRAVEL = new THREE.Color('#8C8F88')
const COL_SPRAY = new THREE.Color('#D3E4DE')

/**
 * Soft ground-effect dust: a continuous exhaust wash while RANGER-01 hovers low,
 * plus a radial ring burst on touchdown / takeoff. World-space, one draw call.
 */
export function TouchdownDust({ shipPoseRef, quality, reducedMotion }: TouchdownDustProps) {
  const count = quality === 'low' ? 48 : quality === 'medium' ? 80 : 110
  const pointsRef = useRef<THREE.Points>(null)
  const { gl } = useThree()

  const sim = useRef({
    cursor: 0,
    emitCarry: 0,
    wasLanded: true,
    vel: new Float32Array(0),
    life: new Float32Array(0),
    maxLife: new Float32Array(0),
    baseSize: new Float32Array(0),
  })

  const { geometry, material } = useMemo(() => {
    const geom = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3).fill(-999)
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geom.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(count), 1))
    geom.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(count), 1))
    geom.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(count * 3), 3))

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uPixelScale: { value: 300 } }]),
      vertexShader: `
        #include <fog_pars_vertex>
        attribute float aAlpha;
        attribute float aSize;
        attribute vec3 aColor;
        uniform float uPixelScale;
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          vAlpha = aAlpha;
          vColor = aColor;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelScale / max(0.1, -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: `
        #include <fog_pars_fragment>
        varying float vAlpha;
        varying vec3 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.05, d) * vAlpha;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor, a);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `,
    })
    return { geometry: geom, material: mat }
  }, [count])

  useEffect(() => {
    sim.current.vel = new Float32Array(count * 3)
    sim.current.life = new Float32Array(count)
    sim.current.maxLife = new Float32Array(count).fill(1)
    sim.current.baseSize = new Float32Array(count)
    sim.current.cursor = 0
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [count, geometry, material])

  useFrame((state, delta) => {
    const pts = pointsRef.current
    const s = sim.current
    if (!pts || s.life.length !== count) return
    const dt = Math.min(delta, 0.05)
    const pose = shipPoseRef.current

    ;(pts.material as THREE.ShaderMaterial).uniforms.uPixelScale.value =
      state.size.height * 0.5 * gl.getPixelRatio()

    const geom = pts.geometry
    const posAttr = geom.attributes.position as THREE.BufferAttribute
    const alphaAttr = geom.attributes.aAlpha as THREE.BufferAttribute
    const sizeAttr = geom.attributes.aSize as THREE.BufferAttribute
    const colAttr = geom.attributes.aColor as THREE.BufferAttribute
    const pos = posAttr.array as Float32Array
    const alpha = alphaAttr.array as Float32Array
    const size = sizeAttr.array as Float32Array
    const col = colAttr.array as Float32Array

    const terrainY = getTerrainHeight(pose.x, pose.z)
    const overWater = getCreekFactor(pose.x, pose.z) > 0.55 && terrainY < CREEK_WATER_LEVEL
    const groundY = overWater ? CREEK_WATER_LEVEL : terrainY
    const alt = pose.y - groundY

    let surface = COL_SOIL
    if (overWater) surface = COL_SPRAY
    else {
      for (const loc of WORLD_LOCATIONS) {
        if (Math.hypot(pose.x - loc.position[0], pose.z - loc.position[1]) < loc.padRadius + 2) {
          surface = COL_GRAVEL
          break
        }
      }
    }

    const spawn = (n: number, speedMin: number, speedMax: number, ringR: number) => {
      for (let k = 0; k < n; k++) {
        const i = s.cursor
        s.cursor = (s.cursor + 1) % count
        const a = Math.random() * Math.PI * 2
        const r = ringR * (0.6 + Math.random() * 0.5)
        const spd = speedMin + Math.random() * (speedMax - speedMin)
        pos[i * 3] = pose.x + Math.cos(a) * r
        pos[i * 3 + 1] = groundY + 0.15
        pos[i * 3 + 2] = pose.z + Math.sin(a) * r
        s.vel[i * 3] = Math.cos(a) * spd
        s.vel[i * 3 + 1] = 0.5 + Math.random() * 1.1
        s.vel[i * 3 + 2] = Math.sin(a) * spd
        const life = 0.9 + Math.random() * 0.6
        s.life[i] = life
        s.maxLife[i] = life
        s.baseSize[i] = 0.9 + Math.random() * 0.9
        col[i * 3] = surface.r
        col[i * 3 + 1] = surface.g
        col[i * 3 + 2] = surface.b
      }
    }

    // Touchdown / takeoff bursts
    if (pose.landed !== s.wasLanded) {
      if (alt < WASH_HEIGHT + 1) spawn(pose.landed ? 26 : 16, 3.2, 6.0, 1.4)
      s.wasLanded = pose.landed
    }

    // Continuous low-hover exhaust wash
    if (!pose.landed && alt < WASH_HEIGHT && !reducedMotion) {
      const proximity = 1 - Math.max(0, alt - 0.6) / (WASH_HEIGHT - 0.6)
      s.emitCarry += dt * 46 * proximity
      const n = Math.floor(s.emitCarry)
      s.emitCarry -= n
      if (n > 0) spawn(n, 2.2, 4.6, 1.2)
    } else {
      s.emitCarry = 0
    }

    for (let i = 0; i < count; i++) {
      if (s.life[i] <= 0) {
        alpha[i] = 0
        continue
      }
      s.life[i] -= dt
      const drag = Math.exp(-2.2 * dt)
      s.vel[i * 3] *= drag
      s.vel[i * 3 + 2] *= drag
      s.vel[i * 3 + 1] = s.vel[i * 3 + 1] * drag - 0.4 * dt
      pos[i * 3] += s.vel[i * 3] * dt
      pos[i * 3 + 1] += s.vel[i * 3 + 1] * dt
      pos[i * 3 + 2] += s.vel[i * 3 + 2] * dt

      const p = Math.max(0, s.life[i] / s.maxLife[i]) // 1 -> 0
      const fadeIn = Math.min(1, (1 - p) * 6)
      alpha[i] = p * fadeIn * 0.5
      size[i] = s.baseSize[i] * (1 + (1 - p) * 1.8)
    }

    posAttr.needsUpdate = true
    alphaAttr.needsUpdate = true
    sizeAttr.needsUpdate = true
    colAttr.needsUpdate = true
  })

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />
}
