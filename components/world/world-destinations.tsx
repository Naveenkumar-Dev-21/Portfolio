'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { LocationId, WORLD_LOCATIONS, WorldLocation, getTerrainHeight } from '@/lib/world-config'

interface WorldDestinationsProps {
  nearestLocationId: LocationId | null
  activePanelId: LocationId | null
  reducedMotion: boolean
  introMode: boolean
  onSelectLocation: (loc: WorldLocation) => void
}

interface EngineeredPadProps {
  radius: number
  isNear: boolean
  materials: Record<string, THREE.Material>
}

function EngineeredLandingPad({ radius, isNear, materials }: EngineeredPadProps) {
  const cornerAngles = useMemo(() => [0, 1, 2, 3, 4, 5].map((i) => (i / 6) * Math.PI * 2), [])

  return (
    <group name="EngineeredLandingPad">
      {/* Concrete foundation apron */}
      <mesh position={[0, 0.06, 0]} material={materials.concrete} receiveShadow>
        <cylinderGeometry args={[radius + 0.35, radius + 0.65, 0.16, 6]} />
      </mesh>
      {/* Graphite armored deck */}
      <mesh position={[0, 0.15, 0]} material={materials.graphite} receiveShadow>
        <cylinderGeometry args={[radius - 0.18, radius + 0.05, 0.1, 6]} />
      </mesh>

      {/* Surface panel division seams */}
      {[0, Math.PI / 3, (2 * Math.PI) / 3].map((rot, idx) => (
        <mesh
          key={idx}
          position={[0, 0.205, 0]}
          rotation={[0, rot, 0]}
          material={materials.brushedMetal}
        >
          <boxGeometry args={[radius * 1.82, 0.014, 0.06]} />
        </mesh>
      ))}

      {/* Painted neutral center landing circle & H-chevron markings (non-emissive) */}
      <mesh position={[0, 0.206, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.deckPaint}>
        <ringGeometry args={[radius * 0.42, radius * 0.48, 24]} />
      </mesh>
      <mesh position={[0, 0.206, 0]} material={materials.deckPaint}>
        <boxGeometry args={[1.35, 0.012, 0.18]} />
      </mesh>
      {[-0.68, 0.68].map((x) => (
        <mesh key={x} position={[x, 0.206, 0]} material={materials.deckPaint}>
          <boxGeometry args={[0.18, 0.012, 1.55]} />
        </mesh>
      ))}
      <mesh position={[0, 0.206, 1.5]} material={materials.amberPaint}>
        <boxGeometry args={[0.9, 0.012, 0.14]} />
      </mesh>

      {/* Perimeter steel brackets & subtle corner edge marker pips */}
      {cornerAngles.map((ang, idx) => {
        const rx = Math.cos(ang) * (radius - 0.24)
        const rz = Math.sin(ang) * (radius - 0.24)
        return (
          <group key={idx} position={[rx, 0.21, rz]} rotation={[0, -ang, 0]}>
            <mesh material={materials.brushedMetal}>
              <boxGeometry args={[0.42, 0.09, 0.52]} />
            </mesh>
            <mesh
              position={[-0.12, 0.05, 0]}
              material={isNear ? materials.cyanGlow : materials.subtleCyan}
            >
              <boxGeometry args={[0.14, 0.035, 0.26]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export function WorldDestinations({
  nearestLocationId,
  activePanelId,
  reducedMotion,
  introMode,
  onSelectLocation,
}: WorldDestinationsProps) {
  const archiveRingARef = useRef<THREE.Mesh>(null)
  const archiveRingBRef = useRef<THREE.Mesh>(null)
  const cyberRadarRef = useRef<THREE.Group>(null)
  const researchDishRef = useRef<THREE.Group>(null)
  const commsDishRef = useRef<THREE.Group>(null)
  const landingPrismRef = useRef<THREE.Mesh>(null)

  const materials = useMemo(() => {
    const concrete = new THREE.MeshStandardMaterial({
      color: '#575C58',
      roughness: 0.9,
      metalness: 0.04,
    })
    const graphite = new THREE.MeshStandardMaterial({
      color: '#242B30',
      roughness: 0.42,
      metalness: 0.72,
    })
    const brushedMetal = new THREE.MeshStandardMaterial({
      color: '#AEB9C3',
      roughness: 0.28,
      metalness: 0.85,
    })
    const forestCladding = new THREE.MeshStandardMaterial({
      color: '#24372D',
      roughness: 0.58,
      metalness: 0.24,
    })
    const deckPaint = new THREE.MeshStandardMaterial({
      color: '#9BA6AC',
      roughness: 0.72,
      metalness: 0.12,
    })
    const amberPaint = new THREE.MeshStandardMaterial({
      color: '#D6A66B',
      roughness: 0.65,
      metalness: 0.15,
    })
    const glassWindow = new THREE.MeshPhysicalMaterial({
      color: '#2A4D52',
      emissive: '#1D4244',
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.2,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.85,
    })
    const subtleCyan = new THREE.MeshStandardMaterial({
      color: '#8BDCCB',
      emissive: '#8BDCCB',
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.2,
    })
    const cyanGlow = new THREE.MeshStandardMaterial({
      color: '#8BDCCB',
      emissive: '#8BDCCB',
      emissiveIntensity: 1.55,
      roughness: 0.2,
      metalness: 0.2,
    })
    const softBeacon = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: new THREE.Color('#8BDCCB') },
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
          float fade = pow(1.0 - vUv.y, 2.2) * smoothstep(0.0, 0.12, vUv.y);
          gl_FragColor = vec4(uColor, fade * 0.065);
        }
      `,
    })

    return {
      concrete,
      graphite,
      brushedMetal,
      forestCladding,
      deckPaint,
      amberPaint,
      glassWindow,
      subtleCyan,
      cyanGlow,
      softBeacon,
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [materials])

  useFrame((state, delta) => {
    if (reducedMotion) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime

    if (landingPrismRef.current) {
      landingPrismRef.current.rotation.y += dt * 0.75
      landingPrismRef.current.position.y = 3.4 + Math.sin(t * 2.0) * 0.12
    }
    if (researchDishRef.current) {
      researchDishRef.current.rotation.y = Math.sin(t * 0.45) * 0.7
    }
    if (cyberRadarRef.current) {
      cyberRadarRef.current.rotation.y += dt * 0.95
    }
    if (archiveRingARef.current && archiveRingBRef.current) {
      archiveRingARef.current.rotation.y += dt * 0.65
      archiveRingARef.current.rotation.x = Math.sin(t * 0.7) * 0.3
      archiveRingBRef.current.rotation.y -= dt * 0.85
      archiveRingBRef.current.rotation.z = Math.cos(t * 0.6) * 0.3
    }
    if (commsDishRef.current) {
      commsDishRef.current.rotation.y += dt * 0.4
    }
  })

  return (
    <group name="WorldDestinations">
      {WORLD_LOCATIONS.map((loc) => {
        const y = getTerrainHeight(loc.position[0], loc.position[1])
        const isNear = nearestLocationId === loc.id

        return (
          <group
            key={loc.id}
            position={[loc.position[0], y, loc.position[1]]}
            onClick={(e) => {
              e.stopPropagation()
              onSelectLocation(loc)
            }}
          >
            {/* Engineered Hexagonal Landing Platform */}
            <EngineeredLandingPad
              radius={loc.padRadius}
              isNear={isNear}
              materials={materials}
            />

            {/* Subtle slim aerial locator filament */}
            <mesh position={[0, 10, 0]} material={materials.softBeacon}>
              <cylinderGeometry args={[0.08, 0.42, 18, 10, 1, true]} />
            </mesh>

            {/* LOC-01: LANDING ZONE — Mission Control Kiosk & Beacon */}
            {loc.id === 'landing' && (
              <group position={[0, 0.12, -5.6]}>
                <mesh position={[0, 0.25, 0]} material={materials.concrete} receiveShadow castShadow>
                  <boxGeometry args={[3.4, 0.5, 2.2]} />
                </mesh>
                <mesh position={[0, 1.3, 0]} material={materials.graphite} castShadow>
                  <boxGeometry args={[2.7, 1.65, 1.65]} />
                </mesh>
                <mesh position={[0, 2.22, 0.08]} rotation={[-0.08, 0, 0]} material={materials.brushedMetal} castShadow>
                  <boxGeometry args={[3.15, 0.22, 2.05]} />
                </mesh>
                {/* Forest-green side cladding */}
                <mesh position={[-1.38, 1.3, 0]} material={materials.forestCladding}>
                  <boxGeometry args={[0.08, 1.3, 1.4]} />
                </mesh>
                <mesh position={[1.38, 1.3, 0]} material={materials.forestCladding}>
                  <boxGeometry args={[0.08, 1.3, 1.4]} />
                </mesh>
                {/* Glass observation strip + subtle console */}
                <mesh position={[0, 1.5, 0.84]} material={materials.glassWindow}>
                  <boxGeometry args={[2.1, 0.62, 0.06]} />
                </mesh>
                <mesh position={[0, 1.36, 0.87]} material={materials.subtleCyan}>
                  <boxGeometry args={[1.5, 0.05, 0.03]} />
                </mesh>
                {/* Comms mast + rotating holo prism */}
                <mesh position={[1.0, 3.05, -0.4]} material={materials.brushedMetal}>
                  <cylinderGeometry args={[0.04, 0.06, 1.6, 8]} />
                </mesh>
                <mesh ref={landingPrismRef} position={[0, 3.4, 0]} material={materials.cyanGlow}>
                  <octahedronGeometry args={[0.36, 0]} />
                </mesh>
              </group>
            )}

            {/* LOC-02: RESEARCH OUTPOST — Multi-Section Modular Research Facility */}
            {loc.id === 'research' && (
              <group position={[0, 0.14, -2.4]}>
                {/* Concrete stepped terrace & entrance ramp */}
                <mesh position={[0, 0.22, 0.2]} material={materials.concrete} receiveShadow castShadow>
                  <boxGeometry args={[7.4, 0.44, 5.2]} />
                </mesh>
                <mesh position={[0, 0.12, 2.95]} rotation={[0.18, 0, 0]} material={materials.concrete} receiveShadow>
                  <boxGeometry args={[2.4, 0.22, 1.1]} />
                </mesh>

                {/* Primary 2-tier lab module */}
                <mesh position={[0.45, 1.65, 0]} material={materials.graphite} castShadow receiveShadow>
                  <boxGeometry args={[4.6, 2.45, 3.6]} />
                </mesh>
                <mesh position={[0.45, 2.98, 0]} material={materials.brushedMetal} castShadow>
                  <boxGeometry args={[4.85, 0.24, 3.85]} />
                </mesh>

                {/* Forest-green insulated side server wing */}
                <mesh position={[-2.65, 1.25, 0.25]} material={materials.forestCladding} castShadow receiveShadow>
                  <boxGeometry args={[1.8, 1.7, 2.9]} />
                </mesh>
                <mesh position={[-2.65, 2.18, 0.25]} material={materials.brushedMetal} castShadow>
                  <boxGeometry args={[1.95, 0.18, 3.05]} />
                </mesh>

                {/* Structural steel ribs along facade */}
                {[-1.3, 0.45, 2.2].map((rx) => (
                  <mesh key={rx} position={[rx, 1.65, 1.82]} material={materials.brushedMetal}>
                    <boxGeometry args={[0.14, 2.45, 0.12]} />
                  </mesh>
                ))}

                {/* Glass observation windows & subtle interior glow */}
                <mesh position={[0.45, 1.85, 1.81]} material={materials.glassWindow}>
                  <boxGeometry args={[3.9, 0.82, 0.08]} />
                </mesh>
                <mesh position={[0.45, 1.56, 1.85]} material={materials.subtleCyan}>
                  <boxGeometry args={[3.4, 0.04, 0.02]} />
                </mesh>

                {/* Airlock entrance doorway */}
                <mesh position={[-2.65, 1.05, 1.72]} material={materials.graphite}>
                  <boxGeometry args={[1.05, 1.35, 0.12]} />
                </mesh>
                <mesh position={[-2.65, 1.82, 1.74]} material={materials.subtleCyan}>
                  <boxGeometry args={[0.85, 0.06, 0.04]} />
                </mesh>

                {/* External cooling tanks / cylindrical units */}
                <mesh position={[3.1, 1.15, -0.7]} material={materials.brushedMetal} castShadow>
                  <cylinderGeometry args={[0.45, 0.48, 1.65, 10]} />
                </mesh>
                <mesh position={[3.1, 1.15, 0.55]} material={materials.forestCladding} castShadow>
                  <cylinderGeometry args={[0.45, 0.48, 1.65, 10]} />
                </mesh>

                {/* Rooftop telemetry dish & antenna */}
                <mesh position={[-2.65, 2.95, -0.3]} material={materials.brushedMetal}>
                  <cylinderGeometry args={[0.03, 0.05, 1.4, 6]} />
                </mesh>
                <group ref={researchDishRef} position={[1.55, 3.35, -0.25]}>
                  <mesh position={[0, 0.25, 0]} material={materials.graphite}>
                    <cylinderGeometry args={[0.14, 0.2, 0.55, 8]} />
                  </mesh>
                  <mesh position={[0, 0.72, 0.15]} rotation={[0.75, 0, 0]} material={materials.brushedMetal}>
                    <coneGeometry args={[0.78, 0.42, 14, 1, true]} />
                  </mesh>
                  <mesh position={[0, 0.82, 0.34]} material={materials.cyanGlow}>
                    <sphereGeometry args={[0.08, 8, 8]} />
                  </mesh>
                </group>
              </group>
            )}

            {/* LOC-03: CYBER LAB — Octagonal Security Operations Center */}
            {loc.id === 'cyber-lab' && (
              <group position={[0, 0.14, -2.2]}>
                <mesh position={[0, 0.22, 0]} material={materials.concrete} receiveShadow castShadow>
                  <cylinderGeometry args={[3.7, 4.0, 0.44, 8]} />
                </mesh>
                {/* Lower armored ops deck */}
                <mesh position={[0, 1.4, 0]} material={materials.graphite} castShadow receiveShadow>
                  <cylinderGeometry args={[2.85, 3.1, 2.0, 8]} />
                </mesh>
                {/* Forest-green upper collar */}
                <mesh position={[0, 2.55, 0]} material={materials.forestCladding} castShadow>
                  <cylinderGeometry args={[2.4, 2.85, 0.45, 8]} />
                </mesh>
                {/* Glass command bridge windows */}
                <mesh position={[0, 1.72, 0]} material={materials.glassWindow}>
                  <cylinderGeometry args={[2.93, 2.93, 0.55, 8]} />
                </mesh>
                {/* Structural steel vertical ribs */}
                {[0, 1, 2, 3].map((i) => (
                  <mesh
                    key={i}
                    position={[0, 1.45, 0]}
                    rotation={[0, (i * Math.PI) / 4, 0]}
                    material={materials.brushedMetal}
                  >
                    <boxGeometry args={[6.1, 2.1, 0.14]} />
                  </mesh>
                ))}
                {/* Rotating precision radar array */}
                <group ref={cyberRadarRef} position={[0, 3.15, 0]}>
                  <mesh material={materials.brushedMetal}>
                    <cylinderGeometry args={[0.16, 0.24, 0.7, 8]} />
                  </mesh>
                  <mesh position={[0, 0.42, 0]} material={materials.brushedMetal}>
                    <boxGeometry args={[2.5, 0.16, 0.22]} />
                  </mesh>
                  <mesh position={[0, 0.42, 0.12]} material={materials.subtleCyan}>
                    <boxGeometry args={[2.1, 0.06, 0.04]} />
                  </mesh>
                </group>
              </group>
            )}

            {/* LOC-04: MEMORY ARCHIVE — Architectural Monolith & Gyroscopic Core */}
            {loc.id === 'memory-archive' && (
              <group position={[0, 0.14, -1.8]}>
                <mesh position={[0, 0.28, 0]} material={materials.concrete} receiveShadow castShadow>
                  <cylinderGeometry args={[2.75, 3.15, 0.56, 6]} />
                </mesh>
                {/* Twin steel monolith fins */}
                <mesh position={[-1.05, 2.15, 0]} rotation={[0, 0, -0.06]} material={materials.graphite} castShadow>
                  <boxGeometry args={[0.55, 3.4, 1.15]} />
                </mesh>
                <mesh position={[1.05, 2.15, 0]} rotation={[0, 0, 0.06]} material={materials.graphite} castShadow>
                  <boxGeometry args={[0.55, 3.4, 1.15]} />
                </mesh>
                <mesh position={[-1.05, 2.15, 0.59]} rotation={[0, 0, -0.06]} material={materials.forestCladding}>
                  <boxGeometry args={[0.32, 2.9, 0.06]} />
                </mesh>
                <mesh position={[1.05, 2.15, 0.59]} rotation={[0, 0, 0.06]} material={materials.forestCladding}>
                  <boxGeometry args={[0.32, 2.9, 0.06]} />
                </mesh>
                {/* Upper steel arch bridge */}
                <mesh position={[0, 3.9, 0]} material={materials.brushedMetal} castShadow>
                  <boxGeometry args={[2.4, 0.34, 1.25]} />
                </mesh>
                {/* Suspended crystalline archive core & gyro rings */}
                <mesh position={[0, 2.35, 0]} material={materials.cyanGlow}>
                  <octahedronGeometry args={[0.48, 0]} />
                </mesh>
                <mesh ref={archiveRingARef} position={[0, 2.35, 0]} material={materials.brushedMetal}>
                  <torusGeometry args={[1.05, 0.04, 8, 28]} />
                </mesh>
                <mesh ref={archiveRingBRef} position={[0, 2.35, 0]} material={materials.subtleCyan}>
                  <torusGeometry args={[0.78, 0.03, 8, 24]} />
                </mesh>
              </group>
            )}

            {/* LOC-05: COMMUNICATION TOWER — Ground Relay Shelter & Transmission Spire */}
            {loc.id === 'comms-tower' && (
              <group position={[0, 0.14, -2.0]}>
                <mesh position={[0, 0.22, 0]} material={materials.concrete} receiveShadow castShadow>
                  <boxGeometry args={[4.4, 0.44, 3.6]} />
                </mesh>
                <mesh position={[0, 1.25, 0]} material={materials.graphite} castShadow receiveShadow>
                  <boxGeometry args={[3.5, 1.65, 2.8]} />
                </mesh>
                <mesh position={[0, 2.14, 0]} material={materials.forestCladding}>
                  <boxGeometry args={[3.65, 0.22, 2.95]} />
                </mesh>
                <mesh position={[0, 1.35, 1.42]} material={materials.glassWindow}>
                  <boxGeometry args={[2.1, 0.55, 0.06]} />
                </mesh>

                {/* Tapered brushed steel lattice mast */}
                <mesh position={[0, 5.4, 0]} material={materials.brushedMetal} castShadow>
                  <cylinderGeometry args={[0.18, 0.78, 6.8, 4]} />
                </mesh>
                <mesh position={[0, 4.2, 0]} material={materials.graphite}>
                  <cylinderGeometry args={[0.72, 0.72, 0.22, 8]} />
                </mesh>
                <mesh position={[0, 6.5, 0]} material={materials.graphite}>
                  <cylinderGeometry args={[0.5, 0.5, 0.2, 8]} />
                </mesh>

                {/* Rotating dual relay dishes */}
                <group ref={commsDishRef} position={[0, 6.65, 0]}>
                  <mesh position={[0.92, 0, 0]} rotation={[0, 0, -Math.PI / 2.6]} material={materials.brushedMetal}>
                    <coneGeometry args={[0.52, 0.34, 12, 1, true]} />
                  </mesh>
                  <mesh position={[-0.92, 0, 0]} rotation={[0, 0, Math.PI / 2.6]} material={materials.brushedMetal}>
                    <coneGeometry args={[0.52, 0.34, 12, 1, true]} />
                  </mesh>
                </group>

                {/* Aviation beacon at apex */}
                <mesh position={[0, 9.0, 0]} material={materials.cyanGlow}>
                  <sphereGeometry args={[0.18, 10, 10]} />
                </mesh>
              </group>
            )}

            {/* Floating Station Waypoint Marker */}
            {!introMode && !activePanelId && (
              <Html
                position={[0, loc.id === 'comms-tower' ? 10.2 : 5.6, 0]}
                center
                distanceFactor={30}
                zIndexRange={[10, 0]}
              >
                <button
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className={`px-2.5 py-1 rounded-md font-mono text-[11px] whitespace-nowrap transition-all border backdrop-blur-md cursor-pointer ${
                    isNear
                      ? 'bg-[#8BDCCB] text-[#101915] border-[#8BDCCB] font-semibold scale-105 shadow-md'
                      : 'bg-[#17211D]/82 text-[#DDE4DF] border-[#8BDCCB]/30 hover:border-[#8BDCCB]'
                  }`}
                >
                  <span className="opacity-70 mr-1.5">{loc.code}</span>
                  <span>{loc.name}</span>
                </button>
              </Html>
            )}
          </group>
        )
      })}
    </group>
  )
}
