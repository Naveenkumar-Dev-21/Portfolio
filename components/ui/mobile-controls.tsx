'use client'

import { useRef, useState } from 'react'
import { Zap, ArrowDownToLine, Compass, Crosshair, Plane } from 'lucide-react'
import { WorldLocation } from '@/lib/world-config'
import { ShipInputState } from '@/components/world/ship-controller'

interface MobileControlsProps {
  inputRef: React.MutableRefObject<ShipInputState>
  nearestLocation: WorldLocation | null
  landed: boolean
  onInteract: (loc: WorldLocation) => void
  onLandToggle: () => void
}

export function MobileControls({
  inputRef,
  nearestLocation,
  landed,
  onInteract,
  onLandToggle,
}: MobileControlsProps) {
  const padRef = useRef<HTMLDivElement>(null)
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 })
  const activePointerId = useRef<number | null>(null)
  const maxRadius = 42

  const updateStick = (clientX: number, clientY: number) => {
    const pad = padRef.current
    if (!pad) return
    const rect = pad.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    let dx = clientX - cx
    let dy = clientY - cy
    const dist = Math.hypot(dx, dy)
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius
      dy = (dy / dist) * maxRadius
    }
    setKnobOffset({ x: dx, y: dy })
    inputRef.current.joyX = dx / maxRadius
    inputRef.current.joyY = -dy / maxRadius
  }

  const resetStick = () => {
    activePointerId.current = null
    setKnobOffset({ x: 0, y: 0 })
    inputRef.current.joyX = 0
    inputRef.current.joyY = 0
  }

  return (
    <div className="fixed inset-x-0 bottom-4 z-30 px-4 flex items-end justify-between pointer-events-none md:hidden select-none">
      {/* Left: Virtual Flight Stick (Pitch Up/Down + Bank Left/Right) */}
      <div
        ref={padRef}
        className="relative w-28 h-28 rounded-full hud-glass border border-accent/30 flex items-center justify-center pointer-events-auto touch-none"
        aria-label="Flight pitch and bank joystick"
        onPointerDown={(e) => {
          e.stopPropagation()
          activePointerId.current = e.pointerId
          e.currentTarget.setPointerCapture(e.pointerId)
          updateStick(e.clientX, e.clientY)
        }}
        onPointerMove={(e) => {
          if (activePointerId.current !== e.pointerId) return
          e.stopPropagation()
          updateStick(e.clientX, e.clientY)
        }}
        onPointerUp={(e) => {
          if (activePointerId.current !== e.pointerId) return
          e.stopPropagation()
          resetStick()
        }}
        onPointerCancel={resetStick}
      >
        <div className="w-14 h-14 rounded-full border border-accent/20" />
        <div
          className="absolute w-11 h-11 rounded-full bg-accent/85 border-2 border-[#101915] shadow-lg"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Right: Throttle, Fire, Boost & Land/Open */}
      <div className="flex flex-col items-end gap-2 pointer-events-auto">
        {nearestLocation && (
          <button
            type="button"
            onClick={() => onInteract(nearestLocation)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-[#101915] font-mono text-caption font-semibold shadow-lg"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>OPEN {nearestLocation.shortName.toUpperCase()}</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onLandToggle}
            className="w-12 h-12 rounded-full hud-glass border border-accent/30 flex flex-col items-center justify-center text-text-primary active:scale-95"
            aria-label={landed ? 'Take off' : 'Land ship'}
          >
            <ArrowDownToLine className="w-4 h-4 text-accent" aria-hidden="true" />
            <span className="font-mono text-[9px] mt-0.5">{landed ? 'TAKEOFF' : 'LAND'}</span>
          </button>

          <button
            type="button"
            aria-label="Hold to fly forward"
            className="w-14 h-14 rounded-full hud-glass-strong border border-accent/50 flex flex-col items-center justify-center text-accent active:scale-95 touch-none"
            onPointerDown={(e) => {
              e.stopPropagation()
              inputRef.current.mobileThrottle = true
            }}
            onPointerUp={(e) => {
              e.stopPropagation()
              inputRef.current.mobileThrottle = false
            }}
            onPointerLeave={() => {
              inputRef.current.mobileThrottle = false
            }}
            onPointerCancel={() => {
              inputRef.current.mobileThrottle = false
            }}
          >
            <Plane className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono text-[10px] font-semibold mt-0.5">FLY</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Fire plasma blasters"
            className="w-14 h-14 rounded-full hud-glass-strong border border-[#D6A66B]/60 flex flex-col items-center justify-center text-[#D6A66B] active:scale-95 touch-none"
            onPointerDown={(e) => {
              e.stopPropagation()
              inputRef.current.fire = true
            }}
            onPointerUp={(e) => {
              e.stopPropagation()
              inputRef.current.fire = false
            }}
            onPointerLeave={() => {
              inputRef.current.fire = false
            }}
            onPointerCancel={() => {
              inputRef.current.fire = false
            }}
          >
            <Crosshair className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono text-[10px] font-semibold mt-0.5">FIRE</span>
          </button>

          <button
            type="button"
            className="w-14 h-14 rounded-full hud-glass-strong border border-accent/50 flex flex-col items-center justify-center text-accent active:scale-95 touch-none"
            aria-label="Boost thrusters"
            onPointerDown={(e) => {
              e.stopPropagation()
              inputRef.current.boost = true
            }}
            onPointerUp={(e) => {
              e.stopPropagation()
              inputRef.current.boost = false
            }}
            onPointerLeave={() => {
              inputRef.current.boost = false
            }}
            onPointerCancel={() => {
              inputRef.current.boost = false
            }}
          >
            <Zap className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono text-[10px] font-semibold mt-0.5">BOOST</span>
          </button>
        </div>
      </div>
    </div>
  )
}
