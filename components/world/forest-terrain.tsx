'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  CREEK_BOUNDS,
  CREEK_WATER_LEVEL,
  WORLD_LOCATIONS,
  WORLD_TERRAIN_SIZE,
  getCreekFactor,
  getTerrainHeight,
  getTrailFactor,
  seededRandom,
} from '@/lib/world-config'

interface ForestTerrainProps {
  quality: 'high' | 'medium' | 'low'
  reducedMotion?: boolean
}

export function ForestTerrain({ quality, reducedMotion = false }: ForestTerrainProps) {
  const segments = quality === 'low' ? 100 : quality === 'medium' ? 140 : 172

  const { terrainGeometry, terrainMaterial } = useMemo(() => {
    const geom = new THREE.PlaneGeometry(WORLD_TERRAIN_SIZE, WORLD_TERRAIN_SIZE, segments, segments)
    geom.rotateX(-Math.PI / 2)

    const pos = geom.attributes.position
    const colors = new Float32Array(pos.count * 3)

    // Balanced late-afternoon natural palette (no monochromatic dark green)
    const colDeepForest = new THREE.Color('#283C2C')
    const colMoss = new THREE.Color('#78866A')
    const colNaturalGrass = new THREE.Color('#536B49')
    const colSoil = new THREE.Color('#554A3B')
    const colSoilLight = new THREE.Color('#6A5D4B')
    const colPadGravel = new THREE.Color('#4A4F4B')
    const colSlopeRock = new THREE.Color('#4B524F')
    const colWetBank = new THREE.Color('#3A3A30')
    const colPebble = new THREE.Color('#6E6A5C')
    const tmp = new THREE.Color()

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const y = getTerrainHeight(x, z)
      pos.setY(i, y)

      const trail = getTrailFactor(x, z)
      const r = Math.hypot(x, z)

      // Multi-frequency organic forest floor variation (moss + pine grass + shaded earth)
      const patchA = Math.sin(x * 0.11) * Math.cos(z * 0.11) * 0.5 + 0.5
      const patchB = Math.sin(x * 0.27 + 1.4) * Math.sin(z * 0.24 - 0.8) * 0.5 + 0.5

      tmp.lerpColors(colDeepForest, colNaturalGrass, patchA)
      tmp.lerp(colMoss, patchB * 0.45)

      // Subtle warm pine-needle / soil patches in dense woods
      if (patchA < 0.28) {
        tmp.lerp(colSoil, (0.28 - patchA) * 1.4)
      }

      // Open grassy central clearing around Landing Zone
      if (r < 17) {
        const clearingBlend = Math.max(0, 1 - r / 17)
        tmp.lerp(colMoss, clearingBlend * 0.55)
      }

      // Natural worn dirt trails leading to each station
      if (trail > 0.02) {
        const trailCol = patchB > 0.5 ? colSoilLight : colSoil
        tmp.lerp(trailCol, trail * 0.92)
      }

      // Gravel / compacted earth apron around landing pads
      for (const loc of WORLD_LOCATIONS) {
        const d = Math.hypot(x - loc.position[0], z - loc.position[1])
        if (d < loc.padRadius + 3.4) {
          const blend = Math.max(0, 1 - d / (loc.padRadius + 3.4))
          tmp.lerp(colPadGravel, blend * 0.72)
        }
      }

      // Rocky valley perimeter ridges
      if (r > 66 || y > 2.1) {
        const rockFactor = Math.min(1, Math.max(0, (y - 1.6) / 6.5))
        tmp.lerp(colSlopeRock, rockFactor * 0.88)
      }

      // Damp earth & pebble banks along the creek
      const creek = getCreekFactor(x, z)
      if (creek > 0.01) {
        tmp.lerp(patchB > 0.55 ? colPebble : colWetBank, Math.min(1, creek * 1.35) * 0.85)
      }

      colors[i * 3] = tmp.r
      colors[i * 3 + 1] = tmp.g
      colors[i * 3 + 2] = tmp.b
    }

    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geom.computeVertexNormals()

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: quality === 'low',
    })

    return { terrainGeometry: geom, terrainMaterial: mat }
  }, [segments, quality])

  // Distant layered mountain silhouettes catching misty horizon fog
  const { mountainGeometry, mountainMaterial } = useMemo(() => {
    const rand = seededRandom(88123)
    const radialSegments = 88
    const heightSteps = 2
    const vertices: number[] = []
    const indices: number[] = []

    const innerR = 90
    const outerR = 142

    for (let i = 0; i <= radialSegments; i++) {
      const theta = (i / radialSegments) * Math.PI * 2
      const cos = Math.cos(theta)
      const sin = Math.sin(theta)
      const peakHeight =
        14 +
        Math.abs(Math.sin(theta * 5.0 + 0.6)) * 20 +
        Math.abs(Math.cos(theta * 11.0)) * 10 +
        rand() * 3.5

      vertices.push(cos * innerR, -1, sin * innerR)
      vertices.push(cos * ((innerR + outerR) * 0.52), peakHeight, sin * ((innerR + outerR) * 0.52))
      vertices.push(cos * outerR, -2, sin * outerR)
    }

    const stride = heightSteps + 1
    for (let i = 0; i < radialSegments; i++) {
      const a = i * stride
      const b = (i + 1) * stride
      indices.push(a, a + 1, b)
      indices.push(b, a + 1, b + 1)
      indices.push(a + 1, a + 2, b + 1)
      indices.push(b + 1, a + 2, b + 2)
    }

    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    geom.setIndex(indices)
    geom.computeVertexNormals()

    const mat = new THREE.MeshStandardMaterial({
      color: '#34443F',
      roughness: 0.96,
      metalness: 0.04,
      flatShading: true,
    })

    return { mountainGeometry: geom, mountainMaterial: mat }
  }, [])

  // Late-afternoon atmospheric sky dome (slate zenith -> misty sage horizon + warm sunlight glow)
  const { skyGeometry, skyMaterial } = useMemo(() => {
    const geom = new THREE.SphereGeometry(175, 36, 22)
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#233840') },
        uMidColor: { value: new THREE.Color('#5A7471') },
        uHorizonColor: { value: new THREE.Color('#A8B5A0') },
        uSunColor: { value: new THREE.Color('#D6A66B') },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        varying vec3 vWorldPos;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y, 0.0, 1.0);

          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, h));
          col = mix(col, uTopColor, smoothstep(0.2, 0.82, h));

          // Warm late-afternoon sun direction matching directionalLight [48, 36, -38]
          vec3 sunDir = normalize(vec3(48.0, 36.0, -38.0));
          float sunDot = max(dot(dir, sunDir), 0.0);
          float sunHalo = pow(sunDot, 7.0);
          float sunDisc = smoothstep(0.9965, 0.9992, sunDot);
          col = mix(col, uSunColor * 1.15, sunHalo * 0.42);
          col += vec3(1.0, 0.91, 0.76) * sunDisc * 0.9;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
    return { skyGeometry: geom, skyMaterial: mat }
  }, [])

  // Stylized creek water: fresnel sky reflection, drifting ripples & sun glints
  const { waterGeometry, waterMaterial } = useMemo(() => {
    const b = CREEK_BOUNDS
    const w = b.maxX - b.minX
    const d = b.maxZ - b.minZ
    const geom = new THREE.PlaneGeometry(w, d, 1, 1)
    geom.rotateX(-Math.PI / 2)
    geom.translate(b.minX + w / 2, CREEK_WATER_LEVEL, b.minZ + d / 2)

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      fog: true,
      depthWrite: false,
      uniforms: THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color('#2B4441') },
          uShallow: { value: new THREE.Color('#4F6E66') },
          uSky: { value: new THREE.Color('#A9BCB3') },
          uSun: { value: new THREE.Color('#FFD6A5') },
        },
      ]),
      vertexShader: `
        #include <fog_pars_vertex>
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vec4 mvPosition = viewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: `
        #include <fog_pars_fragment>
        uniform float uTime;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uSky;
        uniform vec3 uSun;
        varying vec3 vWorldPos;

        void main() {
          vec2 p = vWorldPos.xz;
          float t = uTime;
          // Layered drifting ripples (flow roughly along -X)
          float r1 = sin(p.x * 0.9 + t * 1.6 + sin(p.y * 0.7 + t * 0.4) * 1.2);
          float r2 = sin(p.y * 1.3 - t * 1.1 + p.x * 0.35);
          float r3 = sin((p.x + p.y) * 2.1 + t * 2.4);
          float ripple = r1 * 0.5 + r2 * 0.35 + r3 * 0.15;

          vec3 n = normalize(vec3(ripple * 0.11, 1.0, r2 * 0.08));
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

          vec3 col = mix(uDeep, uShallow, 0.35 + ripple * 0.12);
          col = mix(col, uSky, clamp(0.18 + fresnel * 0.75, 0.0, 0.85));

          // Late-afternoon sun glint matching the key light direction
          vec3 sunDir = normalize(vec3(48.0, 36.0, -38.0));
          vec3 h = normalize(sunDir + viewDir);
          float spec = pow(max(dot(n, h), 0.0), 140.0);
          col += uSun * spec * 1.4;

          gl_FragColor = vec4(col, 0.9);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `,
    })
    return { waterGeometry: geom, waterMaterial: mat }
  }, [])

  const waterRef = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (reducedMotion || !waterRef.current) return
    ;(waterRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value += Math.min(delta, 0.05)
  })

  useEffect(() => {
    return () => {
      waterGeometry.dispose()
      waterMaterial.dispose()
      terrainGeometry.dispose()
      terrainMaterial.dispose()
      mountainGeometry.dispose()
      mountainMaterial.dispose()
      skyGeometry.dispose()
      skyMaterial.dispose()
    }
  }, [terrainGeometry, terrainMaterial, mountainGeometry, mountainMaterial, skyGeometry, skyMaterial, waterGeometry, waterMaterial])

  return (
    <group name="ForestTerrain">
      <mesh geometry={skyGeometry} material={skyMaterial} />
      <mesh
        geometry={terrainGeometry}
        material={terrainMaterial}
        receiveShadow={quality !== 'low'}
      />
      <mesh ref={waterRef} geometry={waterGeometry} material={waterMaterial} renderOrder={1} />
      <mesh geometry={mountainGeometry} material={mountainMaterial} />
    </group>
  )
}
