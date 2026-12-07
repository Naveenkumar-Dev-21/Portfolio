'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { seededRandom } from '@/lib/world-config'

interface AtmosphereEffectsProps {
  quality: 'high' | 'medium' | 'low'
  reducedMotion: boolean
}

export function AtmosphereEffects({ quality, reducedMotion }: AtmosphereEffectsProps) {
  const dustCount = quality === 'low' ? 45 : quality === 'medium' ? 95 : 150
  const pointsRef = useRef<THREE.Points>(null)

  const { dustGeo, dustMat, basePositions } = useMemo(() => {
    const rand = seededRandom(55109)
    const positions = new Float32Array(dustCount * 3)
    const base = new Float32Array(dustCount * 3)

    for (let i = 0; i < dustCount; i++) {
      const angle = rand() * Math.PI * 2
      const dist = 3 + rand() * 54
      const x = Math.cos(angle) * dist
      const y = 0.7 + rand() * 8.5
      const z = Math.sin(angle) * dist
      positions[i * 3] = x
      positions[i * 3 + 1] = y
      positions[i * 3 + 2] = z
      base[i * 3] = x
      base[i * 3 + 1] = y
      base[i * 3 + 2] = z
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const mat = new THREE.PointsMaterial({
      color: '#E7C896',
      size: 0.14,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })

    return { dustGeo: geo, dustMat: mat, basePositions: base }
  }, [dustCount])

  // Subtle warm golden late-afternoon sunbeams angled from [48, 36, -38]
  const { beamGeo, beamMat, beams } = useMemo(() => {
    const geo = new THREE.ConeGeometry(4.2, 26, 14, 1, true)
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color('#D6A66B') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float fadeY = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
          gl_FragColor = vec4(uColor, fadeY * 0.032);
        }
      `,
    })

    const beamSpecs: { pos: [number, number, number]; rot: [number, number, number]; scale: number }[] = [
      { pos: [-6, 12, -5], rot: [0.35, 0, -0.42], scale: 1.1 },
      { pos: [18, 13, -15], rot: [0.35, 0.1, -0.4], scale: 0.9 },
      { pos: [-20, 13, 18], rot: [0.32, -0.1, -0.44], scale: 1.0 },
      { pos: [24, 13, 18], rot: [0.34, 0.08, -0.38], scale: 0.95 },
    ]
    return { beamGeo: geo, beamMat: mat, beams: beamSpecs }
  }, [])

  useFrame((state) => {
    if (reducedMotion || !pointsRef.current) return
    const t = state.clock.elapsedTime
    const attr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < dustCount; i++) {
      const bx = basePositions[i * 3]
      const by = basePositions[i * 3 + 1]
      const bz = basePositions[i * 3 + 2]
      attr.setXYZ(
        i,
        bx + Math.sin(t * 0.38 + i) * 0.4,
        by + Math.sin(t * 0.55 + i * 0.7) * 0.45,
        bz + Math.cos(t * 0.35 + i * 1.1) * 0.4
      )
    }
    attr.needsUpdate = true
  })

  useEffect(() => {
    return () => {
      dustGeo.dispose()
      dustMat.dispose()
      beamGeo.dispose()
      beamMat.dispose()
    }
  }, [dustGeo, dustMat, beamGeo, beamMat])

  return (
    <group name="AtmosphereEffects">
      <points ref={pointsRef} geometry={dustGeo} material={dustMat} />
      {quality !== 'low' &&
        beams.map((b, idx) => (
          <mesh
            key={idx}
            geometry={beamGeo}
            material={beamMat}
            position={b.pos}
            rotation={b.rot}
            scale={[b.scale, 1, b.scale]}
          />
        ))}
    </group>
  )
}
