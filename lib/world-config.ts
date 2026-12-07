export type LocationId =
  | 'landing'
  | 'research'
  | 'cyber-lab'
  | 'memory-archive'
  | 'comms-tower'

export interface WorldLocation {
  id: LocationId
  code: string
  name: string
  shortName: string
  portfolioFocus: string
  description: string
  position: [number, number] // [x, z]
  interactRadius: number
  padRadius: number
  /** Solid collider offset & radius inside the station (so ship doesn't clip through buildings) */
  buildingCollider?: {
    offsetX: number
    offsetZ: number
    radius: number
  }
  accentColor: string
}

export const WORLD_PLAY_RADIUS = 72
export const WORLD_TERRAIN_SIZE = 230

export const WORLD_LOCATIONS: WorldLocation[] = [
  {
    id: 'landing',
    code: 'LOC-01',
    name: 'Landing Zone',
    shortName: 'Landing',
    portfolioFocus: 'Identity & Brief',
    description: 'Central command pad — ForestRanger profile, security impact metrics, resume & quick links.',
    position: [0, 0],
    interactRadius: 8.6,
    padRadius: 6.4,
    buildingCollider: { offsetX: 0, offsetZ: -5.6, radius: 1.8 },
    accentColor: '#8BDCCB',
  },
  {
    id: 'research',
    code: 'LOC-02',
    name: 'Research Outpost',
    shortName: 'Outpost',
    portfolioFocus: 'Projects & Research',
    description: 'Modular engineering bunker housing deployed apps, Wazuh SIEM lab, and AI security research.',
    position: [34, -26],
    interactRadius: 9.2,
    padRadius: 6.2,
    buildingCollider: { offsetX: 0, offsetZ: -2.4, radius: 3.9 },
    accentColor: '#8BDCCB',
  },
  {
    id: 'cyber-lab',
    code: 'LOC-03',
    name: 'Cyber Lab',
    shortName: 'Cyber Lab',
    portfolioFocus: 'Skills & Console',
    description: 'Security operations station — offensive/defensive capabilities, tech stack & live terminal.',
    position: [-36, -24],
    interactRadius: 9.2,
    padRadius: 6.2,
    buildingCollider: { offsetX: 0, offsetZ: -2.2, radius: 3.8 },
    accentColor: '#67E8F9',
  },
  {
    id: 'memory-archive',
    code: 'LOC-04',
    name: 'Memory Archive',
    shortName: 'Archive',
    portfolioFocus: 'Experience & Credentials',
    description: 'Crystalline monolith archive — pentest disclosures, certifications, CTFs & education.',
    position: [-30, 34],
    interactRadius: 9.0,
    padRadius: 6.0,
    buildingCollider: { offsetX: 0, offsetZ: -1.8, radius: 3.1 },
    accentColor: '#A7F3D0',
  },
  {
    id: 'comms-tower',
    code: 'LOC-05',
    name: 'Communication Tower',
    shortName: 'Comms',
    portfolioFocus: 'Contact & Signal',
    description: 'High-gain orbital relay spire — direct email, social channels & encrypted message uplink.',
    position: [36, 32],
    interactRadius: 9.0,
    padRadius: 6.0,
    buildingCollider: { offsetX: 0, offsetZ: -2.0, radius: 2.9 },
    accentColor: '#8BDCCB',
  },
]

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Deterministic seeded pseudo-random helper for repeatable procedural generation.
 */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/**
 * Distance from point (px, pz) to a line segment (ax, az) -> (bx, bz),
 * with subtle organic sine meander so forest paths look natural.
 */
function distanceToTrailSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const dx = bx - ax
  const dz = bz - az
  const lenSq = dx * dx + dz * dz
  if (lenSq === 0) return Math.hypot(px - ax, pz - az)

  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq))
  // Organic perpendicular curve offset along the middle of the trail
  const len = Math.sqrt(lenSq)
  const nx = -dz / len
  const nz = dx / len
  const curve = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2.0) * 2.6

  const cx = ax + dx * t + nx * curve
  const cz = az + dz * t + nz * curve
  return Math.hypot(px - cx, pz - cz)
}

/**
 * Returns 0..1 indicating whether (x, z) lies on a cleared forest trail.
 */
export function getTrailFactor(x: number, z: number): number {
  let minDist = Infinity
  for (let i = 1; i < WORLD_LOCATIONS.length; i++) {
    const [tx, tz] = WORLD_LOCATIONS[i].position
    const d = distanceToTrailSegment(x, z, 0, 0, tx, tz)
    if (d < minDist) minDist = d
  }
  return 1 - smoothstep(1.6, 3.8, minDist)
}

/**
 * Meandering forest creek running behind the Memory Archive & Comms Tower
 * (the +Z side of the valley). It never crosses a trail or station pad.
 */
export const CREEK_POINTS: [number, number][] = [
  [58, 56],
  [46, 57],
  [34, 61],
  [22, 57],
  [8, 60],
  [-6, 56],
  [-18, 59],
  [-27, 66],
  [-33, 74],
]
/** Flat water surface height. Uncarved terrain never dips below -3.0. */
export const CREEK_WATER_LEVEL = -3.35
const CREEK_BED_LEVEL = -4.25
export const CREEK_BOUNDS = { minX: -42, maxX: 66, minZ: 46, maxZ: 82 }

function plainSegmentDistance(px: number, pz: number, ax: number, az: number, bx: number, bz: number) {
  const dx = bx - ax
  const dz = bz - az
  const lenSq = dx * dx + dz * dz
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq))
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t))
}

/** Horizontal distance to the creek centreline (Infinity well outside its bounds). */
export function getCreekDistance(x: number, z: number): number {
  const b = CREEK_BOUNDS
  if (x < b.minX - 6 || x > b.maxX + 6 || z < b.minZ - 6 || z > b.maxZ + 6) return Infinity
  let min = Infinity
  for (let i = 0; i < CREEK_POINTS.length - 1; i++) {
    const [ax, az] = CREEK_POINTS[i]
    const [bx, bz] = CREEK_POINTS[i + 1]
    const d = plainSegmentDistance(x, z, ax, az, bx, bz)
    if (d < min) min = d
  }
  return min
}

/** 1 in the creek channel, easing to 0 across the banks. */
export function getCreekFactor(x: number, z: number): number {
  const d = getCreekDistance(x, z)
  if (d === Infinity) return 0
  return 1 - smoothstep(1.6, 4.6, d)
}

/**
 * Deterministic terrain height at world coordinates (x, z).
 * Central clearing and all five station pads are smoothly flattened so buildings sit flush.
 */
export function getTerrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z)

  // Multi-octave gentle rolling hills
  const hills =
    Math.sin(x * 0.055) * Math.cos(z * 0.052) * 1.45 +
    Math.sin(x * 0.11 + 1.3) * Math.sin(z * 0.095 - 0.7) * 0.65 +
    Math.cos((x + z) * 0.035) * 0.9

  // Flattening mask for central clearing + each station pad
  let flatMask = smoothstep(9.5, 22.0, r)
  for (let i = 1; i < WORLD_LOCATIONS.length; i++) {
    const [lx, lz] = WORLD_LOCATIONS[i].position
    const d = Math.hypot(x - lx, z - lz)
    flatMask *= smoothstep(6.2, 13.5, d)
  }

  // Slightly depress trails so paths sit nicely in the terrain
  const trailFlatten = 1 - getTrailFactor(x, z) * 0.65

  // Valley rim elevation beyond playable boundary
  const rimLift = smoothstep(68, 108, r) * 14.5 + Math.max(0, Math.sin(Math.atan2(z, x) * 7) * 2.5) * smoothstep(72, 105, r)

  const h = hills * flatMask * trailFlatten + rimLift

  // Carve the shallow creek channel
  const creek = getCreekFactor(x, z)
  return creek > 0 ? h + (CREEK_BED_LEVEL - h) * creek : h
}

/**
 * Computes terrain surface normal via finite differences for ship hover alignment.
 */
export function getTerrainNormal(x: number, z: number): [number, number, number] {
  const eps = 0.6
  const hL = getTerrainHeight(x - eps, z)
  const hR = getTerrainHeight(x + eps, z)
  const hD = getTerrainHeight(x, z - eps)
  const hU = getTerrainHeight(x, z + eps)

  const nx = hL - hR
  const ny = 2 * eps
  const nz = hD - hU
  const len = Math.hypot(nx, ny, nz) || 1
  return [nx / len, ny / len, nz / len]
}

export interface ObstacleCircle {
  x: number
  z: number
  radius: number
}

/**
 * Generates deterministic rock obstacles outside clearing, pads, and trails.
 */
export function generateRockPositions(count: number): { x: number; z: number; scale: number; rotY: number }[] {
  const rand = seededRandom(42077)
  const rocks: { x: number; z: number; scale: number; rotY: number }[] = []
  let attempts = 0

  while (rocks.length < count && attempts < count * 10) {
    attempts++
    const angle = rand() * Math.PI * 2
    const dist = 14 + rand() * 58
    const x = Math.cos(angle) * dist
    const z = Math.sin(angle) * dist

    if (getTrailFactor(x, z) > 0.25) continue
    if (getCreekDistance(x, z) < 5.5) continue

    let nearStation = false
    for (const loc of WORLD_LOCATIONS) {
      if (Math.hypot(x - loc.position[0], z - loc.position[1]) < loc.padRadius + 3.2) {
        nearStation = true
        break
      }
    }
    if (nearStation) continue

    const scale = 0.75 + rand() * 1.65
    rocks.push({ x, z, scale, rotY: rand() * Math.PI * 2 })
  }

  return rocks
}

export const STATIC_ROCKS = generateRockPositions(42)

export const WORLD_COLLIDERS: ObstacleCircle[] = [
  ...WORLD_LOCATIONS.filter((l) => l.buildingCollider).map((l) => ({
    x: l.position[0] + (l.buildingCollider?.offsetX ?? 0),
    z: l.position[1] + (l.buildingCollider?.offsetZ ?? 0),
    radius: l.buildingCollider?.radius ?? 2.5,
  })),
  ...STATIC_ROCKS.filter((r) => r.scale > 1.25).map((r) => ({
    x: r.x,
    z: r.z,
    radius: r.scale * 0.95,
  })),
]

export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    )
  } catch {
    return false
  }
}

