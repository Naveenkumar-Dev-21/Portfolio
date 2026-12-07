'use client'

import { useEffect, useRef } from 'react'
import { CREEK_POINTS, LocationId, WORLD_LOCATIONS } from '@/lib/world-config'
import type { ShipPose } from '@/components/world/ship-controller'
import type { RadarFeed } from '@/components/world/aerial-combat'

interface TacticalRadarProps {
  shipPoseRef: React.MutableRefObject<ShipPose>
  radarRef: React.MutableRefObject<RadarFeed>
  visited: LocationId[]
  size: number
  range?: number
  reducedMotion: boolean
  className?: string
}

const ACCENT = '#8BDCCB'
const AMBER = '#D6A66B'
const HOSTILE = '#E05252'

/**
 * Heading-up tactical radar. Reads live refs on its own ~30 fps loop so the
 * React tree never re-renders for radar updates.
 */
export function TacticalRadar({
  shipPoseRef,
  radarRef,
  visited,
  size,
  range = 80,
  reducedMotion,
  className = '',
}: TacticalRadarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const visitedRef = useRef<LocationId[]>(visited)

  useEffect(() => {
    visitedRef.current = visited
  }, [visited])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = size * dpr
    canvas.height = size * dpr

    let raf = 0
    let last = 0
    const R = size / 2 - 6
    const scale = R / range

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (now - last < 33) return
      last = now

      const pose = shipPoseRef.current
      const feed = radarRef.current
      const sinY = Math.sin(pose.yaw)
      const cosY = Math.cos(pose.yaw)
      // Ship basis on the ground plane: forward = (-sin, -cos), right = (cos, -sin)
      const project = (wx: number, wz: number): [number, number] => {
        const dx = wx - pose.x
        const dz = wz - pose.z
        const right = dx * cosY - dz * sinY
        const fwd = -dx * sinY - dz * cosY
        return [right * scale, -fwd * scale]
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, size, size)
      ctx.save()
      ctx.translate(size / 2, size / 2)

      // Scope background & range rings
      ctx.beginPath()
      ctx.arc(0, 0, R, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(11, 18, 15, 0.72)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(139, 220, 203, 0.35)'
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.save()
      ctx.beginPath()
      ctx.arc(0, 0, R, 0, Math.PI * 2)
      ctx.clip()

      ctx.strokeStyle = 'rgba(139, 220, 203, 0.12)'
      for (const f of [1 / 3, 2 / 3]) {
        ctx.beginPath()
        ctx.arc(0, 0, R * f, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(-R, 0)
      ctx.lineTo(R, 0)
      ctx.moveTo(0, -R)
      ctx.lineTo(0, R)
      ctx.stroke()

      // Sweep
      if (!reducedMotion) {
        const a = ((now / 1000) * 1.6) % (Math.PI * 2)
        const grad = ctx.createConicGradient
          ? ctx.createConicGradient(a - Math.PI / 2, 0, 0)
          : null
        if (grad) {
          // Conic runs clockwise from the leading edge; the trail sits just before it (near stop 1)
          grad.addColorStop(0, 'rgba(139, 220, 203, 0)')
          grad.addColorStop(0.88, 'rgba(139, 220, 203, 0)')
          grad.addColorStop(1, 'rgba(139, 220, 203, 0.24)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.arc(0, 0, R, a - Math.PI / 2 - 0.75, a - Math.PI / 2)
          ctx.closePath()
          ctx.fill()
        }
      }

      // Creek
      ctx.strokeStyle = 'rgba(120, 170, 175, 0.4)'
      ctx.lineWidth = 2
      ctx.beginPath()
      CREEK_POINTS.forEach(([cx, cz], i) => {
        const [sx, sy] = project(cx, cz)
        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      })
      ctx.stroke()
      ctx.restore()

      // Stations (clamped to the rim as chevrons when out of range)
      ctx.font = '600 8px ui-monospace, SFMono-Regular, Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const loc of WORLD_LOCATIONS) {
        let [sx, sy] = project(loc.position[0], loc.position[1])
        const d = Math.hypot(sx, sy)
        const outside = d > R - 7
        if (outside) {
          sx = (sx / d) * (R - 7)
          sy = (sy / d) * (R - 7)
        }
        const seen = visitedRef.current.includes(loc.id)
        ctx.strokeStyle = loc.accentColor
        ctx.fillStyle = seen ? loc.accentColor : 'rgba(11, 18, 15, 0.9)'
        ctx.lineWidth = 1.25
        if (outside) {
          const ang = Math.atan2(sy, sx)
          ctx.save()
          ctx.translate(sx, sy)
          ctx.rotate(ang)
          ctx.beginPath()
          ctx.moveTo(4, 0)
          ctx.lineTo(-3, -3.5)
          ctx.lineTo(-3, 3.5)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.rect(sx - 3.5, sy - 3.5, 7, 7)
          ctx.fill()
          ctx.stroke()
          ctx.fillStyle = 'rgba(230, 238, 234, 0.85)'
          ctx.fillText(loc.code.slice(-2), sx, sy - 9)
        }
      }

      // Drone blips with relative-altitude carets
      feed.drones.forEach((dr, i) => {
        if (!dr.active) return
        const [sx, sy] = project(dr.x, dr.z)
        const d = Math.hypot(sx, sy)
        if (d > R - 3) return
        const locked = i === feed.lockIndex
        ctx.fillStyle = HOSTILE
        ctx.beginPath()
        ctx.arc(sx, sy, 2.4, 0, Math.PI * 2)
        ctx.fill()
        const rel = dr.y - pose.y
        if (Math.abs(rel) > 4) {
          ctx.beginPath()
          const dir = rel > 0 ? -1 : 1
          ctx.moveTo(sx - 2.5, sy + dir * 4)
          ctx.lineTo(sx + 2.5, sy + dir * 4)
          ctx.lineTo(sx, sy + dir * 6.5)
          ctx.closePath()
          ctx.fill()
        }
        if (locked) {
          ctx.strokeStyle = AMBER
          ctx.lineWidth = 1.25
          ctx.beginPath()
          ctx.moveTo(sx, sy - 6)
          ctx.lineTo(sx + 6, sy)
          ctx.lineTo(sx, sy + 6)
          ctx.lineTo(sx - 6, sy)
          ctx.closePath()
          ctx.stroke()
        }
      })

      // North marker on the rim
      // World north is -Z: in the heading-up frame that is (right = sin yaw, forward = cos yaw)
      const nx = sinY * (R - 1)
      const ny = -cosY * (R - 1)
      ctx.fillStyle = 'rgba(11, 18, 15, 0.95)'
      ctx.beginPath()
      ctx.arc(nx, ny, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = ACCENT
      ctx.fillText('N', nx, ny + 0.5)

      // RANGER-01 at the centre
      ctx.fillStyle = ACCENT
      ctx.beginPath()
      ctx.moveTo(0, -6)
      ctx.lineTo(4.5, 5)
      ctx.lineTo(0, 2.5)
      ctx.lineTo(-4.5, 5)
      ctx.closePath()
      ctx.fill()

      ctx.restore()
    }

    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [size, range, reducedMotion, shipPoseRef, radarRef])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Tactical radar showing RANGER-01's heading, the five stations and hostile drones"
    />
  )
}
