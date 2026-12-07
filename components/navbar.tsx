'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Menu, X, Download, ArrowUpRight, Compass } from 'lucide-react'
import { navItems, personalInfo, siteConfig } from '@/lib/data'
import { NavItem } from '@/lib/types'
import { ThemeToggle } from './theme-toggle'

interface NavbarProps {
  onSwitchTo3D?: () => void
  webglSupported?: boolean
}

export function Navbar({ onSwitchTo3D, webglSupported = true }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')

  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), [])

  useEffect(() => {
    const sectionIds = navItems.map((i) => i.href.replace('#', '')).filter((id) => id !== 'contact')

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12)
      const scrollPosition = window.scrollY + 120
      let current = ''
      for (const id of sectionIds) {
        const el = document.getElementById(id)
        if (el && el.offsetTop <= scrollPosition && el.offsetTop + el.offsetHeight > scrollPosition) {
          current = `#${id}`
          break
        }
      }
      setActiveSection(current)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close on Escape + lock body scroll while open
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMobileMenu()
    }
    if (isMobileMenuOpen) {
      document.addEventListener('keydown', onKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [isMobileMenuOpen, closeMobileMenu])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300 ${
        isScrolled ? 'bg-background/85 backdrop-blur-md border-b border-border' : 'bg-background/60 backdrop-blur-sm border-b border-transparent'
      }`}
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-container h-full flex items-center justify-between gap-4">
        <Link
          href="#top"
          className="group flex items-center gap-2 font-mono text-body font-semibold text-text-primary rounded-md px-1 py-1"
          aria-label={`${siteConfig.name} — home`}
          onClick={closeMobileMenu}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />
          <span className="tracking-tight group-hover:text-accent transition-colors">{siteConfig.name}</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          {navItems.map((item: NavItem) => {
            const isActive = activeSection === item.href
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative text-body-sm font-medium transition-colors px-3 py-1.5 rounded-md ${
                  isActive ? 'text-accent' : 'text-text-secondary hover:text-text-primary hover:bg-surface/60'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {onSwitchTo3D && webglSupported && (
            <button
              type="button"
              onClick={onSwitchTo3D}
              className="inline-flex items-center gap-1.5 text-caption font-mono font-semibold text-[#101915] bg-accent hover:bg-accent-muted rounded-lg px-3 py-1.5 transition-colors"
              aria-label="Switch to 3D Exploration mode"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D EXPLORATION</span>
            </button>
          )}
          <a
            href={personalInfo.resume}
            download
            className="inline-flex items-center gap-1.5 text-body-sm font-medium text-text-secondary hover:text-text-primary transition-colors px-3 py-1.5 rounded-md hover:bg-surface border border-transparent hover:border-border"
          >
            <Download className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>Resume</span>
          </a>
          <ThemeToggle />
          <Link
            href="#contact"
            className="inline-flex items-center gap-1.5 text-body-sm font-semibold text-accent bg-accent/10 border border-accent/30 rounded-lg px-4 py-2 hover:bg-accent/20 hover:border-accent/50 transition-all"
          >
            <span>Contact</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {onSwitchTo3D && webglSupported && (
            <button
              type="button"
              onClick={onSwitchTo3D}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-accent text-[#101915] font-mono text-[11px] font-semibold"
              aria-label="Switch to 3D Exploration mode"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>3D</span>
            </button>
          )}
          <ThemeToggle />
          <button
            className="p-2 text-text-primary hover:text-accent transition-colors border border-border rounded-lg bg-surface/50"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        id="mobile-menu"
        className={`md:hidden fixed inset-x-0 top-16 bg-background/95 backdrop-blur-xl border-b border-border shadow-xl transition-all duration-300 overflow-y-auto ${
          isMobileMenuOpen ? 'max-h-[85vh] opacity-100 py-4' : 'max-h-0 opacity-0 py-0 pointer-events-none'
        }`}
        role="navigation"
        aria-label="Mobile navigation"
        aria-hidden={!isMobileMenuOpen}
      >
        <div className="px-container space-y-2">
          {navItems.map((item: NavItem) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center justify-between p-3 rounded-lg bg-surface border border-border text-body font-medium text-text-secondary hover:text-accent hover:border-accent/30 hover:translate-x-0.5 transition-all"
              onClick={closeMobileMenu}
            >
              <span>{item.label}</span>
              <span className="text-accent" aria-hidden="true">→</span>
            </Link>
          ))}
          <div className="pt-3 border-t border-border flex flex-col gap-2">
            <a
              href={personalInfo.resume}
              download
              className="flex items-center justify-center gap-2 p-3 rounded-lg border border-border text-body font-medium text-text-primary hover:bg-surface transition-colors"
              onClick={closeMobileMenu}
            >
              <Download className="w-4 h-4 text-accent" aria-hidden="true" />
              <span>Download Resume (PDF)</span>
            </a>
            <Link
              href="#contact"
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-accent/15 border border-accent/40 text-body font-medium text-text-primary hover:bg-accent/25 transition-colors"
              onClick={closeMobileMenu}
            >
              <span>Contact</span>
              <ArrowUpRight className="w-4 h-4 text-accent" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
