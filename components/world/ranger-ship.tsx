'use client'

import { forwardRef, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export interface RangerShipProps {
  throttleRef: React.MutableRefObject<number>
  boostingRef: React.MutableRefObject<boolean>
  landingProgressRef: React.MutableRefObject<number> // 0 = airborne, 1 = landed
  reducedMotion: boolean
}

function createFuselageGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  // Sleek chined arrow planform (extruded vertically and rotated so +Y becomes -Z nose)
  shape.moveTo(0, 2.55)
  shape.lineTo(0.28, 1.85)
  shape.lineTo(0.62, 0.95)
  shape.lineTo(0.95, 0.1) // LERX strake flare
  shape.lineTo(0.86, -1.25)
  shape.lineTo(0.54, -2.05)
  shape.lineTo(0, -2.18)
  shape.lineTo(-0.54, -2.05)
  shape.lineTo(-0.86, -1.25)
  shape.lineTo(-0.95, 0.1)
  shape.lineTo(-0.62, 0.95)
  shape.lineTo(-0.28, 1.85)
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.11,
    bevelSegments: 2,
  })
  geom.rotateX(-Math.PI / 2)
  geom.translate(0, -0.21, 0)
  geom.computeVertexNormals()
  return geom
}

function createWingGeometry(side: 1 | -1): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0.75 * side, 0.42)
  shape.lineTo(2.45 * side, -0.78)
  shape.lineTo(2.58 * side, -1.28)
  shape.lineTo(1.62 * side, -1.48)
  shape.lineTo(0.82 * side, -1.12)
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.04,
    bevelSegments: 1,
  })
  geom.rotateX(-Math.PI / 2)
  geom.translate(0, -0.045, 0)
  geom.computeVertexNormals()
  return geom
}

function createTailFinGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.lineTo(0.85, 0)
  shape.lineTo(0.98, 0.62)
  shape.lineTo(0.55, 0.68)
  shape.closePath()

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  })
  geom.rotateY(Math.PI / 2)
  geom.translate(-0.027, 0, -0.45)
  geom.computeVertexNormals()
  return geom
}

const PARTICLE_COUNT = 38

export const RangerShip = forwardRef<THREE.Group, RangerShipProps>(function RangerShip(
  { throttleRef, boostingRef, landingProgressRef, reducedMotion },
  ref
) {
  const bodyGroupRef = useRef<THREE.Group>(null)
  const leftPlumeRef = useRef<THREE.Mesh>(null)
  const rightPlumeRef = useRef<THREE.Mesh>(null)
  const leftStrobeRef = useRef<THREE.Mesh>(null)
  const rightStrobeRef = useRef<THREE.Mesh>(null)
  const frontStrutRef = useRef<THREE.Group>(null)
  const leftStrutRef = useRef<THREE.Group>(null)
  const rightStrutRef = useRef<THREE.Group>(null)
  const leftContrailRef = useRef<THREE.Mesh>(null)
  const rightContrailRef = useRef<THREE.Mesh>(null)
  const engineLightRef = useRef<THREE.PointLight>(null)

  const exhaustPointsRef = useRef<THREE.Points>(null)
  const particleAges = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT))
  const particlePositions = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3))
  const particleCursor = useRef(0)

  const geometries = useMemo(() => {
    const hull = createFuselageGeometry()
    const leftWing = createWingGeometry(-1)
    const rightWing = createWingGeometry(1)
    const tailFin = createTailFinGeometry()
    const canopy = new THREE.SphereGeometry(0.44, 20, 14)
    canopy.scale(0.85, 0.62, 2.25)
    const plume = new THREE.ConeGeometry(0.19, 1.35, 14, 1, true)
    plume.rotateX(Math.PI / 2)
    plume.translate(0, 0, 0.68)

    const contrail = new THREE.PlaneGeometry(0.06, 2.8)
    contrail.rotateX(-Math.PI / 2)
    contrail.translate(0, 0, 1.4)

    const exhaustGeo = new THREE.BufferGeometry()
    exhaustGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions.current, 3))
    return { hull, leftWing, rightWing, tailFin, canopy, plume, contrail, exhaustGeo }
  }, [])

  const materials = useMemo(() => {
    // Distinct PBR material tiers
    const graphite = new THREE.MeshStandardMaterial({
      color: '#242B30',
      roughness: 0.34,
      metalness: 0.78,
    })
    const brushedMetal = new THREE.MeshStandardMaterial({
      color: '#AEB9C3',
      roughness: 0.25,
      metalness: 0.88,
    })
    const forestPanel = new THREE.MeshStandardMaterial({
      color: '#24372D',
      roughness: 0.56,
      metalness: 0.26,
    })
    const darkTrim = new THREE.MeshStandardMaterial({
      color: '#171C20',
      roughness: 0.48,
      metalness: 0.68,
    })
    const canopy = new THREE.MeshPhysicalMaterial({
      color: '#345F64',
      emissive: '#10292B',
      emissiveIntensity: 0.25,
      roughness: 0.08,
      metalness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      transparent: true,
      opacity: 0.72,
    })
    const engineGlow = new THREE.MeshStandardMaterial({
      color: '#8BDCCB',
      emissive: '#8BDCCB',
      emissiveIntensity: 1.7,
      roughness: 0.2,
      metalness: 0.1,
    })
    const plume = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color('#8BDCCB') },
        uIntensity: { value: 0.9 },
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
        uniform float uIntensity;
        varying vec2 vUv;
        void main() {
          float fade = pow(vUv.y, 1.65);
          gl_FragColor = vec4(uColor * (1.0 + uIntensity * 0.45), fade * 0.68 * uIntensity);
        }
      `,
    })
    const navLightLeft = new THREE.MeshStandardMaterial({
      color: '#D6A66B',
      emissive: '#D6A66B',
      emissiveIntensity: 1.5,
    })
    const navLightRight = new THREE.MeshStandardMaterial({
      color: '#8BDCCB',
      emissive: '#8BDCCB',
      emissiveIntensity: 1.5,
    })
    const exhaustParticles = new THREE.PointsMaterial({
      color: '#8BDCCB',
      size: 0.12,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const contrailMat = new THREE.MeshBasicMaterial({
      color: '#DDE4DF',
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    return {
      graphite,
      brushedMetal,
      forestPanel,
      darkTrim,
      canopy,
      engineGlow,
      plume,
      navLightLeft,
      navLightRight,
      exhaustParticles,
      contrailMat,
    }
  }, [])

  useEffect(() => {
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particleAges.current[i] = 1.0
      particlePositions.current[i * 3] = 0
      particlePositions.current[i * 3 + 1] = -999
      particlePositions.current[i * 3 + 2] = 2.0
    }
    return () => {
      Object.values(geometries).forEach((g) => g.dispose())
      Object.values(materials).forEach((m) => m.dispose())
    }
  }, [geometries, materials])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const throttle = throttleRef.current
    const boosting = boostingRef.current
    const landProg = landingProgressRef.current

    // Gentle hover bob when airborne
    if (bodyGroupRef.current && !reducedMotion) {
      const hoverAmp = (1 - landProg) * 0.075
      bodyGroupRef.current.position.y = Math.sin(t * 2.5) * hoverAmp
    }

    // Restrained thruster glow & plume scaling
    const intensity = landProg > 0.85 ? 0.18 : 0.55 + throttle * 0.72 + (boosting ? 0.85 : 0)
    const plumeScaleZ = landProg > 0.85 ? 0.18 : 0.52 + throttle * 0.7 + (boosting ? 0.9 : 0)
    const flicker = reducedMotion ? 1 : 0.94 + Math.sin(t * 34) * 0.06

    if (leftPlumeRef.current && rightPlumeRef.current) {
      const sXY = (0.8 + (boosting ? 0.28 : 0)) * flicker
      leftPlumeRef.current.scale.set(sXY, sXY, plumeScaleZ * flicker)
      rightPlumeRef.current.scale.set(sXY, sXY, plumeScaleZ * flicker)
    }
    materials.plume.uniforms.uIntensity.value = intensity * flicker
    materials.engineGlow.emissiveIntensity = 1.0 + intensity * 0.95

    if (engineLightRef.current) {
      engineLightRef.current.intensity = 0.75 + intensity * 0.95
    }

    // Wingtip contrail ribbons fade in cleanly at cruise/boost speeds
    const contrailOpacity = landProg > 0.7 ? 0 : Math.max(0, (throttle - 0.35) * 0.42 + (boosting ? 0.18 : 0))
    materials.contrailMat.opacity = Math.min(0.42, contrailOpacity)
    if (leftContrailRef.current && rightContrailRef.current) {
      const lenScale = 0.55 + throttle * 0.95 + (boosting ? 0.65 : 0)
      leftContrailRef.current.scale.set(1, 1, lenScale)
      rightContrailRef.current.scale.set(1, 1, lenScale)
      leftContrailRef.current.visible = contrailOpacity > 0.02
      rightContrailRef.current.visible = contrailOpacity > 0.02
    }

    // Subtle navigation light pulse
    const pulse = reducedMotion ? 1.4 : Math.sin(t * 4.5) > 0.72 ? 2.4 : 0.55
    materials.navLightLeft.emissiveIntensity = pulse
    materials.navLightRight.emissiveIntensity = pulse

    // Landing gear articulation
    const gearDeploy = THREE.MathUtils.clamp(landProg, 0, 1)
    if (frontStrutRef.current) {
      frontStrutRef.current.position.y = THREE.MathUtils.lerp(-0.08, -0.54, gearDeploy)
      frontStrutRef.current.rotation.x = THREE.MathUtils.lerp(-1.15, 0.16, gearDeploy)
      frontStrutRef.current.visible = gearDeploy > 0.04
    }
    if (leftStrutRef.current) {
      leftStrutRef.current.position.y = THREE.MathUtils.lerp(-0.06, -0.54, gearDeploy)
      leftStrutRef.current.rotation.z = THREE.MathUtils.lerp(1.0, 0.2, gearDeploy)
      leftStrutRef.current.visible = gearDeploy > 0.04
    }
    if (rightStrutRef.current) {
      rightStrutRef.current.position.y = THREE.MathUtils.lerp(-0.06, -0.54, gearDeploy)
      rightStrutRef.current.rotation.z = THREE.MathUtils.lerp(-1.0, -0.2, gearDeploy)
      rightStrutRef.current.visible = gearDeploy > 0.04
    }

    // Exhaust particles
    if (exhaustPointsRef.current && !reducedMotion) {
      const ages = particleAges.current
      const pos = particlePositions.current
      const speed = 2.4 + throttle * 4.2 + (boosting ? 4.8 : 0)

      if (landProg < 0.85) {
        for (const side of [-0.96, 0.96]) {
          const idx = particleCursor.current
          particleCursor.current = (particleCursor.current + 1) % PARTICLE_COUNT
          ages[idx] = 0
          pos[idx * 3] = side + (Math.random() - 0.5) * 0.1
          pos[idx * 3 + 1] = 0.04 + (Math.random() - 0.5) * 0.08
          pos[idx * 3 + 2] = 1.95
        }
      }

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        ages[i] += dt * (boosting ? 2.5 : 1.8)
        if (ages[i] < 1.0) {
          pos[i * 3 + 2] += dt * speed
          pos[i * 3 + 1] += (Math.random() - 0.5) * dt * 0.2
        } else {
          pos[i * 3 + 1] = -999
        }
      }
      const attr = exhaustPointsRef.current.geometry.attributes.position as THREE.BufferAttribute
      attr.needsUpdate = true
    }
  })

  return (
    <group ref={ref} name="RANGER-01">
      <group ref={bodyGroupRef}>
        {/* 1. SCULPTED AERODYNAMIC FUSELAGE */}
        <group name="hullGroup">
          <mesh geometry={geometries.hull} material={materials.graphite} castShadow receiveShadow />

          {/* Brushed titanium dorsal spine & nose trim */}
          <mesh position={[0, 0.28, 0.35]} material={materials.brushedMetal} castShadow>
            <boxGeometry args={[0.56, 0.14, 2.25]} />
          </mesh>
          <mesh position={[0, 0.22, -1.45]} rotation={[0.14, 0, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[0.32, 0.11, 1.05]} />
          </mesh>

          {/* Forest-green tactical composite panels */}
          <mesh position={[0, 0.36, 0.45]} material={materials.forestPanel}>
            <boxGeometry args={[0.38, 0.05, 1.45]} />
          </mesh>
          <mesh position={[-0.72, 0.14, -0.35]} rotation={[0, 0.14, 0.22]} material={materials.forestPanel}>
            <boxGeometry args={[0.22, 0.18, 1.55]} />
          </mesh>
          <mesh position={[0.72, 0.14, -0.35]} rotation={[0, -0.14, -0.22]} material={materials.forestPanel}>
            <boxGeometry args={[0.22, 0.18, 1.55]} />
          </mesh>

          {/* Sharp nose cone + sensor pitot tip */}
          <mesh position={[0, -0.02, -2.65]} rotation={[-Math.PI / 2, 0, 0]} material={materials.brushedMetal} castShadow>
            <coneGeometry args={[0.22, 0.72, 8]} />
          </mesh>
          <mesh position={[0, -0.02, -3.12]} rotation={[-Math.PI / 2, 0, 0]} material={materials.darkTrim}>
            <cylinderGeometry args={[0.02, 0.045, 0.36, 6]} />
          </mesh>

          {/* Ventral keel & sensor housing */}
          <mesh position={[0, -0.26, -0.45]} material={materials.darkTrim}>
            <boxGeometry args={[0.42, 0.14, 2.1]} />
          </mesh>

          {/* Canted twin vertical stabilizers (sleek fighter/explorer rear silhouette) */}
          <mesh
            position={[-0.68, 0.24, 1.48]}
            rotation={[0, 0, 0.36]}
            geometry={geometries.tailFin}
            material={materials.graphite}
            castShadow
          />
          <mesh
            position={[0.68, 0.24, 1.48]}
            rotation={[0, 0, -0.36]}
            geometry={geometries.tailFin}
            material={materials.graphite}
            castShadow
          />
          <mesh position={[-0.88, 0.74, 1.62]} rotation={[0, 0, 0.36]} material={materials.forestPanel}>
            <boxGeometry args={[0.06, 0.22, 0.38]} />
          </mesh>
          <mesh position={[0.88, 0.74, 1.62]} rotation={[0, 0, -0.36]} material={materials.forestPanel}>
            <boxGeometry args={[0.06, 0.22, 0.38]} />
          </mesh>
        </group>

        {/* 2. TRANSPARENT REFLECTIVE COCKPIT */}
        <group name="cockpitGroup">
          {/* Canopy frame bezel */}
          <mesh position={[0, 0.28, -0.62]} material={materials.brushedMetal}>
            <boxGeometry args={[0.68, 0.1, 1.85]} />
          </mesh>
          <mesh position={[0, 0.42, -0.64]} geometry={geometries.canopy} material={materials.canopy} />
          {/* Pilot seat & subtle HUD visor inside */}
          <mesh position={[0, 0.34, -0.45]} material={materials.darkTrim}>
            <boxGeometry args={[0.3, 0.24, 0.32]} />
          </mesh>
          <mesh position={[0, 0.33, -0.95]} rotation={[-0.45, 0, 0]} material={materials.engineGlow}>
            <boxGeometry args={[0.3, 0.05, 0.14]} />
          </mesh>
        </group>

        {/* 3. SWEPT SYMMETRICAL WINGS */}
        <group name="wingsGroup">
          <mesh geometry={geometries.leftWing} material={materials.graphite} castShadow receiveShadow />
          <mesh geometry={geometries.rightWing} material={materials.graphite} castShadow receiveShadow />

          {/* Brushed metallic leading-edge slats */}
          <mesh position={[-1.62, 0.02, 0.16]} rotation={[0, 0.62, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[1.95, 0.08, 0.14]} />
          </mesh>
          <mesh position={[1.62, 0.02, 0.16]} rotation={[0, -0.62, 0]} material={materials.brushedMetal}>
            <boxGeometry args={[1.95, 0.08, 0.14]} />
          </mesh>

          {/* Forest-green composite wing inlays */}
          <mesh position={[-1.64, 0.065, 0.64]} rotation={[0, 0.56, 0]} material={materials.forestPanel}>
            <boxGeometry args={[1.3, 0.035, 0.46]} />
          </mesh>
          <mesh position={[1.64, 0.065, 0.64]} rotation={[0, -0.56, 0]} material={materials.forestPanel}>
            <boxGeometry args={[1.3, 0.035, 0.46]} />
          </mesh>

          {/* Wingtip navigation lights */}
          <mesh position={[-2.54, 0.04, 1.05]} material={materials.brushedMetal}>
            <boxGeometry args={[0.12, 0.09, 0.52]} />
          </mesh>
          <mesh position={[2.54, 0.04, 1.05]} material={materials.brushedMetal}>
            <boxGeometry args={[0.12, 0.09, 0.52]} />
          </mesh>
          <mesh ref={leftStrobeRef} position={[-2.58, 0.05, 0.85]} material={materials.navLightLeft}>
            <sphereGeometry args={[0.05, 8, 8]} />
          </mesh>
          <mesh ref={rightStrobeRef} position={[2.58, 0.05, 0.85]} material={materials.navLightRight}>
            <sphereGeometry args={[0.05, 8, 8]} />
          </mesh>
          <mesh
            ref={leftContrailRef}
            position={[-2.56, 0.04, 1.25]}
            geometry={geometries.contrail}
            material={materials.contrailMat}
          />
          <mesh
            ref={rightContrailRef}
            position={[2.56, 0.04, 1.25]}
            geometry={geometries.contrail}
            material={materials.contrailMat}
          />
        </group>

        {/* 4. INTEGRATED TWIN PROPULSION NACELLES */}
        <group name="enginesGroup">
          {([-0.96, 0.96] as const).map((xPos, idx) => (
            <group key={xPos} position={[xPos, 0.04, 0.92]}>
              {/* Blended wing-root fairing */}
              <mesh position={[xPos > 0 ? -0.18 : 0.18, 0, -0.15]} material={materials.graphite}>
                <boxGeometry args={[0.36, 0.34, 1.45]} />
              </mesh>
              {/* Octagonal sculpted nacelle cowl */}
              <mesh rotation={[Math.PI / 2, Math.PI / 8, 0]} material={materials.graphite} castShadow>
                <cylinderGeometry args={[0.25, 0.28, 1.85, 8]} />
              </mesh>
              {/* Brushed titanium forward intake lip */}
              <mesh rotation={[Math.PI / 2, Math.PI / 8, 0]} position={[0, 0, -0.82]} material={materials.brushedMetal}>
                <cylinderGeometry args={[0.23, 0.26, 0.32, 8]} />
              </mesh>
              {/* Forest green nacelle dorsal strip */}
              <mesh position={[0, 0.22, -0.05]} material={materials.forestPanel}>
                <boxGeometry args={[0.22, 0.08, 1.2]} />
              </mesh>
              {/* Recessed intake turbine core */}
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.94]} material={materials.darkTrim}>
                <cylinderGeometry args={[0.18, 0.18, 0.08, 10]} />
              </mesh>
              {/* Brushed metallic thrust-vectoring exhaust nozzle */}
              <mesh rotation={[Math.PI / 2, Math.PI / 8, 0]} position={[0, 0, 0.96]} material={materials.brushedMetal}>
                <cylinderGeometry args={[0.19, 0.25, 0.26, 8]} />
              </mesh>
              {/* Restrained cyan plasma core */}
              <mesh position={[0, 0, 1.04]} material={materials.engineGlow}>
                <sphereGeometry args={[0.15, 12, 12]} />
              </mesh>
              {/* Exhaust plume */}
              <mesh
                ref={idx === 0 ? leftPlumeRef : rightPlumeRef}
                position={[0, 0, 1.08]}
                geometry={geometries.plume}
                material={materials.plume}
              />
            </group>
          ))}

          {/* Restrained cyan engine illumination on aft wings/ground */}
          <pointLight
            ref={engineLightRef}
            position={[0, 0.1, 2.2]}
            color="#8BDCCB"
            intensity={1.4}
            distance={7.5}
            decay={2}
          />
        </group>

        {/* 5. RETRACTABLE 3-POINT LANDING GEAR */}
        <group name="landingGearGroup">
          <group ref={frontStrutRef} position={[0, -0.32, -1.48]}>
            <mesh material={materials.brushedMetal}>
              <cylinderGeometry args={[0.04, 0.04, 0.48, 8]} />
            </mesh>
            <mesh position={[0, -0.24, 0]} material={materials.darkTrim}>
              <boxGeometry args={[0.22, 0.06, 0.4]} />
            </mesh>
          </group>

          <group ref={leftStrutRef} position={[-0.78, -0.32, 0.85]}>
            <mesh material={materials.brushedMetal}>
              <cylinderGeometry args={[0.045, 0.045, 0.52, 8]} />
            </mesh>
            <mesh position={[0, -0.26, 0]} material={materials.darkTrim}>
              <boxGeometry args={[0.22, 0.06, 0.54]} />
            </mesh>
          </group>

          <group ref={rightStrutRef} position={[0.78, -0.32, 0.85]}>
            <mesh material={materials.brushedMetal}>
              <cylinderGeometry args={[0.045, 0.045, 0.52, 8]} />
            </mesh>
            <mesh position={[0, -0.26, 0]} material={materials.darkTrim}>
              <boxGeometry args={[0.22, 0.06, 0.54]} />
            </mesh>
          </group>
        </group>

        {/* 6. EXHAUST PARTICLES */}
        <points
          ref={exhaustPointsRef}
          geometry={geometries.exhaustGeo}
          material={materials.exhaustParticles}
          frustumCulled={false}
        />
      </group>
    </group>
  )
})
