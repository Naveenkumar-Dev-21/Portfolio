'use client'

import { useState, useEffect } from 'react'

const roles = [
  'Penetration Tester',
  'Security Researcher',
  'Vulnerability Hunter',
  'Full-Stack Developer',
  'Security Engineer',
]

const TYPING_SPEED = 70
const DELETING_SPEED = 35
const PAUSE_BEFORE_DELETE = 1800
const PAUSE_BEFORE_NEXT = 600

export function Typewriter() {
  const [currentRoleIndex, setCurrentRoleIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  const currentRole = roles[currentRoleIndex]

  useEffect(() => {
    let timeout: NodeJS.Timeout

    if (!isDeleting) {
      if (displayText.length < currentRole.length) {
        timeout = setTimeout(() => {
          setDisplayText(currentRole.slice(0, displayText.length + 1))
        }, TYPING_SPEED)
      } else {
        timeout = setTimeout(() => setIsDeleting(true), PAUSE_BEFORE_DELETE)
      }
    } else {
      if (displayText.length > 0) {
        timeout = setTimeout(() => {
          setDisplayText(currentRole.slice(0, displayText.length - 1))
        }, DELETING_SPEED)
      } else {
        timeout = setTimeout(() => {
          setIsDeleting(false)
          setCurrentRoleIndex((prev) => (prev + 1) % roles.length)
        }, PAUSE_BEFORE_NEXT)
      }
    }

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, currentRole])

  return (
    <span className="inline-flex items-center font-mono font-medium text-text-primary">
      <span>{displayText}</span>
      <span className="inline-block w-2 h-4 ml-1 bg-accent animate-pulse align-middle" aria-hidden="true" />
    </span>
  )
}