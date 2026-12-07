'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  STATIC_ROCKS,
  WORLD_LOCATIONS,
  getCreekDistance,
  getTerrainHeight,
  getTrailFactor,
  seededRandom,
} from '@/lib/world-config'

interface ProceduralForestProps {
  quality: 'high' | 'medium' | 'low'
  reducedMotion?: boolean
}

/**
 * Injects a cheap GPU wind sway into an instanced MeshStandardMaterial.
 * Displacement grows with local height (minY..maxY) so bases stay planted;
 * phase is offset by each instance's world position so the canopy ripples.
 */
function applyWind(
  material: THREE.MeshStandardMaterial,
  timeUniform: { value: number },
  opts: { amp: number; speed: number; minY: number; maxY: number; key: string }
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = timeUniform
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uWindTime;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 windInst = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
        #else
          vec2 windInst = vec2(0.0);
        #endif
        float windW = smoothstep(${opts.minY.toFixed(2)}, ${opts.maxY.toFixed(2)}, position.y);
        float windPh = uWindTime * ${opts.speed.toFixed(2)} + windInst.x * 0.13 + windInst.y * 0.11;
        float windGust = 0.65 + 0.35 * sin(uWindTime * 0.37 + windInst.x * 0.02);
        transformed.x += (sin(windPh) * 0.7 + sin(windPh * 2.3 + 1.7) * 0.3) * ${opts.amp.toFixed(3)} * windW * windGust;
        transformed.z += cos(windPh * 0.83 + 0.6) * ${(opts.amp * 0.55).toFixed(3)} * windW * windGust;`
      )
  }
  material.customProgramCacheKey = () => `wind-${opts.key}`
}

function appendGeometry(
  geom: THREE.BufferGeometry,
  positions: number[],
  normals: number[]
) {
  const nonIndexed = geom.index ? geom.toNonIndexed() : geom
  nonIndexed.computeVertexNormals()
  const posAttr = nonIndexed.attributes.position
  const normAttr = nonIndexed.attributes.normal
  for (let i = 0; i < posAttr.count; i++) {
    positions.push(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i))
    normals.push(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i))
  }
  if (nonIndexed !== geom) nonIndexed.dispose()
}

/**
 * 4-tier layered pine crown merged into a single BufferGeometry (1 draw call for all crowns).
 */
function createPineCrownGeometry(): THREE.BufferGeometry {
  const tiers = [
    { radius: 1.75, height: 2.25, y: 2.2, sides: 8 },
    { radius: 1.4, height: 2.05, y: 3.35, sides: 8 },
    { radius: 1.0, height: 1.85, y: 4.4, sides: 7 },
    { radius: 0.58, height: 1.55, y: 5.35, sides: 7 },
  ]

  const positions: number[] = []
  const normals: number[] = []

  for (let idx = 0; idx < tiers.length; idx++) {
    const tier = tiers[idx]
    const cone = new THREE.ConeGeometry(tier.radius, tier.height, tier.sides)
    cone.rotateY(idx * 0.42)
    cone.translate(0, tier.y, 0)
    appendGeometry(cone, positions, normals)
    cone.dispose()
  }

  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  return merged
}

/**
 * Multi-frond fern rosette merged into 1 BufferGeometry.
 */
function createFernGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const frondCount = 5

  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.2
    const blade = new THREE.ConeGeometry(0.18, 0.95, 4)
    blade.scale(1.0, 1.0, 0.22)
    blade.translate(0, 0.45, 0)
    blade.rotateX(0.88)
    blade.rotateY(angle)
    appendGeometry(blade, positions, normals)
    blade.dispose()
  }

  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  return merged
}

/**
 * 3-blade grass tuft merged into 1 BufferGeometry.
 */
function createGrassTuftGeometry(): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.3
    const blade = new THREE.ConeGeometry(0.09, 0.52, 3)
    blade.scale(1.0, 1.0, 0.3)
    blade.translate(0, 0.26, 0)
    blade.rotateX(0.28)
    blade.rotateY(angle)
    appendGeometry(blade, positions, normals)
    blade.dispose()
  }

  const merged = new THREE.BufferGeometry()
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  return merged
}

function createJitteredRockGeometry(): THREE.BufferGeometry {
  const base = new THREE.DodecahedronGeometry(1.0, 1)
  const pos = base.attributes.position
  const rand = seededRandom(991)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const jitter = 0.82 + rand() * 0.34
    pos.setXYZ(i, x * jitter, y * (0.64 + rand() * 0.28), z * jitter)
  }
  base.computeVertexNormals()
  return base
}

export function ProceduralForest({ quality, reducedMotion = false }: ProceduralForestProps) {
  const treeCount = quality === 'low' ? 210 : quality === 'medium' ? 380 : 560
  const bushCount = quality === 'low' ? 95 : quality === 'medium' ? 190 : 280
  const fernCount = quality === 'low' ? 120 : quality === 'medium' ? 240 : 380
  const grassCount = quality === 'low' ? 160 : quality === 'medium' ? 340 : 520
  const logCount = quality === 'low' ? 14 : 26

  const trunkRef = useRef<THREE.InstancedMesh>(null)
  const crownRef = useRef<THREE.InstancedMesh>(null)
  const rockRef = useRef<THREE.InstancedMesh>(null)
  const bushRef = useRef<THREE.InstancedMesh>(null)
  const fernRef = useRef<THREE.InstancedMesh>(null)
  const grassRef = useRef<THREE.InstancedMesh>(null)
  const logRef = useRef<THREE.InstancedMesh>(null)
  const bollardPostRef = useRef<THREE.InstancedMesh>(null)
  const bollardLightRef = useRef<THREE.InstancedMesh>(null)

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.16, 0.34, 2.35, 7)
    trunk.translate(0, 1.05, 0)
    const crown = createPineCrownGeometry()
    const rock = createJitteredRockGeometry()
    const bush = new THREE.DodecahedronGeometry(0.58, 1)
    bush.scale(1.2, 0.68, 1.2)
    const fern = createFernGeometry()
    const grass = createGrassTuftGeometry()
    const fallenLog = new THREE.CylinderGeometry(0.24, 0.3, 3.2, 7)
    fallenLog.rotateZ(Math.PI / 2)
    const bollardPost = new THREE.CylinderGeometry(0.09, 0.12, 0.72, 6)
    bollardPost.translate(0, 0.36, 0)
    const bollardLight = new THREE.CylinderGeometry(0.07, 0.07, 0.1, 6)
    bollardLight.translate(0, 0.74, 0)

    return { trunk, crown, rock, bush, fern, grass, fallenLog, bollardPost, bollardLight }
  }, [])

  // Use #FFFFFF base color on tinted InstancedMeshes so instanceColor renders accurately without darkening
  const materials = useMemo(() => {
    const trunk = new THREE.MeshStandardMaterial({
      color: '#4B3A2C',
      roughness: 0.94,
      metalness: 0.02,
    })
    const crown = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.86,
      metalness: 0.02,
      flatShading: true,
    })
    const rock = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.9,
      metalness: 0.06,
      flatShading: true,
    })
    const bush = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.88,
      metalness: 0.02,
      flatShading: true,
    })
    const fern = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.84,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
    const grass = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.86,
      metalness: 0.01,
      side: THREE.DoubleSide,
    })
    const fallenLog = new THREE.MeshStandardMaterial({
      color: '#4F3E30',
      roughness: 0.95,
      metalness: 0.02,
    })
    const bollardPost = new THREE.MeshStandardMaterial({
      color: '#242B30',
      roughness: 0.52,
      metalness: 0.65,
    })
    const bollardLight = new THREE.MeshStandardMaterial({
      color: '#8BDCCB',
      emissive: '#8BDCCB',
      emissiveIntensity: 1.15,
      roughness: 0.25,
      metalness: 0.2,
    })

    // Wind: one shared time uniform (reached via mesh refs each frame). Ferns & grass sway from mid-height, pines only at their upper tips
    const windTime = { value: 0 }
    crown.userData.windTime = windTime
    applyWind(crown, windTime, { amp: 0.16, speed: 1.1, minY: 3.2, maxY: 6.2, key: 'crown' })
    applyWind(fern, windTime, { amp: 0.11, speed: 1.9, minY: 0.12, maxY: 0.9, key: 'fern' })
    applyWind(grass, windTime, { amp: 0.09, speed: 2.4, minY: 0.05, maxY: 0.52, key: 'grass' })

    return { trunk, crown, rock, bush, fern, grass, fallenLog, bollardPost, bollardLight }
  }, [])

  useFrame((_, delta) => {
    if (reducedMotion || !crownRef.current) return
    const wt = (crownRef.current.material as THREE.Material).userData.windTime as { value: number } | undefined
    if (wt) wt.value += Math.min(delta, 0.05)
  })

  const placements = useMemo(() => {
    const rand = seededRandom(13379)

    const isClearOfStations = (x: number, z: number, extraMargin: number) => {
      if (getCreekDistance(x, z) < 4.2 + extraMargin * 0.25) return false
      for (const loc of WORLD_LOCATIONS) {
        if (Math.hypot(x - loc.position[0], z - loc.position[1]) < loc.padRadius + extraMargin) {
          return false
        }
      }
      return true
    }

    // 1. Pine trees (varied height & canopy width)
    const trees: {
      x: number
      y: number
      z: number
      scaleXZ: number
      scaleY: number
      rotY: number
      colorHex: string
    }[] = []
    const pinePalette = ['#536B49', '#435A3E', '#627951', '#354D36', '#4A6344']
    let attempts = 0

    while (trees.length < treeCount && attempts < treeCount * 16) {
      attempts++
      const angle = rand() * Math.PI * 2
      const dist = 14.5 + Math.pow(rand(), 0.72) * 72
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist

      if (getTrailFactor(x, z) > 0.14) continue
      if (!isClearOfStations(x, z, 3.6)) continue

      const y = getTerrainHeight(x, z)
      const scaleXZ = 0.72 + rand() * 0.68
      const scaleY = 0.78 + rand() * 0.98
      const colorHex = pinePalette[Math.floor(rand() * pinePalette.length)]
      trees.push({ x, y, z, scaleXZ, scaleY, rotY: rand() * Math.PI * 2, colorHex })
    }

    // 2. Bushes & shrubs
    const bushes: { x: number; y: number; z: number; scale: number; rotY: number; colorHex: string }[] = []
    const bushPalette = ['#536B49', '#647953', '#78866A', '#41573B']
    attempts = 0
    while (bushes.length < bushCount && attempts < bushCount * 14) {
      attempts++
      const angle = rand() * Math.PI * 2
      const dist = 11 + rand() * 64
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      if (getTrailFactor(x, z) > 0.32) continue
      if (!isClearOfStations(x, z, 2.0)) continue

      bushes.push({
        x,
        y: getTerrainHeight(x, z) + 0.14,
        z,
        scale: 0.65 + rand() * 1.1,
        rotY: rand() * Math.PI * 2,
        colorHex: bushPalette[Math.floor(rand() * bushPalette.length)],
      })
    }

    // 3. Ferns
    const ferns: { x: number; y: number; z: number; scale: number; rotY: number; colorHex: string }[] = []
    const fernPalette = ['#5C754F', '#6C845C', '#78866A']
    attempts = 0
    while (ferns.length < fernCount && attempts < fernCount * 12) {
      attempts++
      const angle = rand() * Math.PI * 2
      const dist = 9.5 + rand() * 62
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      if (getTrailFactor(x, z) > 0.42) continue
      if (!isClearOfStations(x, z, 1.4)) continue

      ferns.push({
        x,
        y: getTerrainHeight(x, z),
        z,
        scale: 0.65 + rand() * 0.75,
        rotY: rand() * Math.PI * 2,
        colorHex: fernPalette[Math.floor(rand() * fernPalette.length)],
      })
    }

    // 4. Grass clusters around clearings & trail borders
    const grasses: { x: number; y: number; z: number; scale: number; rotY: number; colorHex: string }[] = []
    const grassPalette = ['#78866A', '#657A57', '#869272']
    attempts = 0
    while (grasses.length < grassCount && attempts < grassCount * 10) {
      attempts++
      const angle = rand() * Math.PI * 2
      const dist = 7.5 + rand() * 60
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      if (getTrailFactor(x, z) > 0.55) continue
      if (!isClearOfStations(x, z, 0.8)) continue

      grasses.push({
        x,
        y: getTerrainHeight(x, z),
        z,
        scale: 0.7 + rand() * 0.9,
        rotY: rand() * Math.PI * 2,
        colorHex: grassPalette[Math.floor(rand() * grassPalette.length)],
      })
    }

    // 5. Fallen logs
    const logs: { x: number; y: number; z: number; scale: number; rotY: number }[] = []
    attempts = 0
    while (logs.length < logCount && attempts < logCount * 20) {
      attempts++
      const angle = rand() * Math.PI * 2
      const dist = 16 + rand() * 52
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      if (getTrailFactor(x, z) > 0.15) continue
      if (!isClearOfStations(x, z, 4.0)) continue

      logs.push({
        x,
        y: getTerrainHeight(x, z) + 0.16,
        z,
        scale: 0.75 + rand() * 0.65,
        rotY: rand() * Math.PI * 2,
      })
    }

    // 6. Subtle trail guide bollards
    const bollards: { x: number; y: number; z: number }[] = []
    for (let i = 1; i < WORLD_LOCATIONS.length; i++) {
      const [tx, tz] = WORLD_LOCATIONS[i].position
      const len = Math.hypot(tx, tz)
      const dx = tx / len
      const dz = tz / len
      const nx = -dz
      const nz = dx
      for (let step = 11.5; step <= len - 8.5; step += 8.5) {
        const side = step % 17 < 9 ? 1 : -1
        const t = step / len
        const curve = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2.0) * 2.6
        const bx = dx * step + nx * (curve + side * 2.7)
        const bz = dz * step + nz * (curve + side * 2.7)
        bollards.push({
          x: bx,
          y: getTerrainHeight(bx, bz),
          z: bz,
        })
      }
    }

    return { trees, bushes, ferns, grasses, logs, bollards }
  }, [treeCount, bushCount, fernCount, grassCount, logCount])

  useEffect(() => {
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()

    if (trunkRef.current && crownRef.current) {
      placements.trees.forEach((t, i) => {
        dummy.position.set(t.x, t.y - 0.12, t.z)
        dummy.rotation.set(0, t.rotY, 0)
        dummy.scale.set(t.scaleXZ, t.scaleY, t.scaleXZ)
        dummy.updateMatrix()
        trunkRef.current!.setMatrixAt(i, dummy.matrix)
        crownRef.current!.setMatrixAt(i, dummy.matrix)

        color.set(t.colorHex)
        crownRef.current!.setColorAt(i, color)
      })
      trunkRef.current.instanceMatrix.needsUpdate = true
      crownRef.current.instanceMatrix.needsUpdate = true
      if (crownRef.current.instanceColor) crownRef.current.instanceColor.needsUpdate = true
    }

    if (rockRef.current) {
      const rockPalette = ['#5D6360', '#4E5350', '#6A6D67', '#55524C']
      STATIC_ROCKS.forEach((r, i) => {
        const y = getTerrainHeight(r.x, r.z)
        dummy.position.set(r.x, y + r.scale * 0.24, r.z)
        dummy.rotation.set(0.12, r.rotY, 0.08)
        dummy.scale.set(r.scale, r.scale, r.scale)
        dummy.updateMatrix()
        rockRef.current!.setMatrixAt(i, dummy.matrix)
        color.set(rockPalette[i % rockPalette.length])
        rockRef.current!.setColorAt(i, color)
      })
      rockRef.current.instanceMatrix.needsUpdate = true
      if (rockRef.current.instanceColor) rockRef.current.instanceColor.needsUpdate = true
    }

    if (bushRef.current) {
      placements.bushes.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z)
        dummy.rotation.set(0, b.rotY, 0)
        dummy.scale.set(b.scale, b.scale, b.scale)
        dummy.updateMatrix()
        bushRef.current!.setMatrixAt(i, dummy.matrix)
        color.set(b.colorHex)
        bushRef.current!.setColorAt(i, color)
      })
      bushRef.current.instanceMatrix.needsUpdate = true
      if (bushRef.current.instanceColor) bushRef.current.instanceColor.needsUpdate = true
    }

    if (fernRef.current) {
      placements.ferns.forEach((f, i) => {
        dummy.position.set(f.x, f.y, f.z)
        dummy.rotation.set(0, f.rotY, 0)
        dummy.scale.set(f.scale, f.scale, f.scale)
        dummy.updateMatrix()
        fernRef.current!.setMatrixAt(i, dummy.matrix)
        color.set(f.colorHex)
        fernRef.current!.setColorAt(i, color)
      })
      fernRef.current.instanceMatrix.needsUpdate = true
      if (fernRef.current.instanceColor) fernRef.current.instanceColor.needsUpdate = true
    }

    if (grassRef.current) {
      placements.grasses.forEach((g, i) => {
        dummy.position.set(g.x, g.y, g.z)
        dummy.rotation.set(0, g.rotY, 0)
        dummy.scale.set(g.scale, g.scale, g.scale)
        dummy.updateMatrix()
        grassRef.current!.setMatrixAt(i, dummy.matrix)
        color.set(g.colorHex)
        grassRef.current!.setColorAt(i, color)
      })
      grassRef.current.instanceMatrix.needsUpdate = true
      if (grassRef.current.instanceColor) grassRef.current.instanceColor.needsUpdate = true
    }

    if (logRef.current) {
      placements.logs.forEach((l, i) => {
        dummy.position.set(l.x, l.y, l.z)
        dummy.rotation.set(0, l.rotY, 0)
        dummy.scale.set(l.scale, l.scale, l.scale)
        dummy.updateMatrix()
        logRef.current!.setMatrixAt(i, dummy.matrix)
      })
      logRef.current.instanceMatrix.needsUpdate = true
    }

    if (bollardPostRef.current && bollardLightRef.current) {
      placements.bollards.forEach((b, i) => {
        dummy.position.set(b.x, b.y, b.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        bollardPostRef.current!.setMatrixAt(i, dummy.matrix)
        bollardLightRef.current!.setMatrixAt(i, dummy.matrix)
      })
      bollardPostRef.current.instanceMatrix.needsUpdate = true
      bollardLightRef.current.instanceMatrix.needsUpdate = true
    }
  }, [placements])

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [geometries, materials])

  return (
    <group name="ProceduralForest">
      <instancedMesh
        ref={trunkRef}
        args={[geometries.trunk, materials.trunk, placements.trees.length]}
        castShadow={quality === 'high'}
        receiveShadow={quality !== 'low'}
      />
      <instancedMesh
        ref={crownRef}
        args={[geometries.crown, materials.crown, placements.trees.length]}
        castShadow={quality !== 'low'}
        receiveShadow={quality !== 'low'}
      />
      <instancedMesh
        ref={rockRef}
        args={[geometries.rock, materials.rock, STATIC_ROCKS.length]}
        castShadow={quality !== 'low'}
        receiveShadow={quality !== 'low'}
      />
      <instancedMesh
        ref={bushRef}
        args={[geometries.bush, materials.bush, placements.bushes.length]}
        receiveShadow={quality !== 'low'}
      />
      <instancedMesh
        ref={fernRef}
        args={[geometries.fern, materials.fern, placements.ferns.length]}
      />
      <instancedMesh
        ref={grassRef}
        args={[geometries.grass, materials.grass, placements.grasses.length]}
      />
      <instancedMesh
        ref={logRef}
        args={[geometries.fallenLog, materials.fallenLog, placements.logs.length]}
        castShadow={quality === 'high'}
        receiveShadow={quality !== 'low'}
      />
      <instancedMesh
        ref={bollardPostRef}
        args={[geometries.bollardPost, materials.bollardPost, placements.bollards.length]}
      />
      <instancedMesh
        ref={bollardLightRef}
        args={[geometries.bollardLight, materials.bollardLight, placements.bollards.length]}
      />
    </group>
  )
}
