'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, X, FileText, ArrowUpRight } from 'lucide-react'
import { navItems, personalInfo } from '@/lib/data'
import { NavItem } from '@/lib/types'
import { ThemeToggle } from './theme-toggle'

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)

      // Active section observer
      const sections = ['about', 'experience', 'projects', 'skills', 'practice', 'education', 'beyond']
      const scrollPosition = window.scrollY + 200

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId)
        if (el) {
          const top = el.offsetTop
          const height = el.offsetHeight
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(`#${sectionId}`)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (!isMounted) {
    return (
      <header className="fixed top-0 left-0 right-0 z-50 h-16" aria-label="Main navigation">
        <div className="max-w-7xl mx-auto px-container h-full flex items-center justify-between" />
      </header>
    )
  }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 h-16 transition-all duration-300 ${
        isScrolled
          ? 'bg-background/85 backdrop-blur-md border-b border-border/80 shadow-sm'
          : 'bg-transparent'
      }`}
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-container h-full flex items-center justify-between">
        <Link
          href="#"
          className="group flex items-center gap-2.5 font-mono text-body font-semibold text-text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-md px-1.5 py-1"
          aria-label={`${personalInfo.name} - Home`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" aria-hidden="true" />
          <span className="tracking-tight group-hover:text-accent transition-colors">
            NV<span className="text-accent">.</span>dev
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-surface-elevated/60 border border-border/60 rounded-full px-3 py-1 backdrop-blur-sm">
          {navItems.map((item: NavItem) => {
            const isActive = activeSection === item.href
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`text-body-sm font-medium transition-all duration-200 px-3 py-1.5 rounded-full ${
                  isActive
                    ? 'bg-accent/15 text-accent font-semibold shadow-sm'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface/80'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={personalInfo.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-body-sm font-medium text-text-secondary hover:text-text-primary transition-colors px-3 py-1.5 rounded-md hover:bg-surface border border-transparent hover:border-border"
          >
            <FileText className="w-4 h-4 text-accent" aria-hidden="true" />
            <span>Resume</span>
          </a>

          <ThemeToggle />

          <a
            href="#contact"
            className="flex items-center gap-1.5 text-body-sm font-medium text-text-primary bg-accent/15 border border-accent/30 rounded-lg px-4 py-2 hover:bg-accent/25 hover:border-accent/50 transition-all duration-200 shadow-sm"
          >
            <span>Let's Connect</span>
            <ArrowUpRight className="w-4 h-4 text-accent" aria-hidden="true" />
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            className="p-2 text-text-primary hover:text-accent transition-colors border border-border rounded-lg bg-surface/50"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <div
        id="mobile-menu"
        className={`md:hidden fixed inset-x-0 top-16 bg-background/95 backdrop-blur-xl border-b border-border shadow-xl transition-all duration-300 ease-in-out overflow-hidden ${
          isMobileMenuOpen ? 'max-h-[85vh] opacity-100 py-6' : 'max-h-0 opacity-0 py-0'
        }`}
        role="navigation"
        aria-label="Mobile navigation"
      >
        <div className="px-container space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item: NavItem) => (
              <Link
                key={item.label}
                href={item.href}
                className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/70 border border-border/50 text-body font-medium text-text-secondary hover:text-accent hover:border-accent/30 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span>{item.label}</span>
                <span className="text-accent text-caption">→</span>
              </Link>
            ))}
          </div>

          <div className="pt-4 border-t border-border flex flex-col gap-3">
            <a
              href={personalInfo.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 p-3 rounded-lg border border-border text-body font-medium text-text-primary hover:bg-surface transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FileText className="w-4 h-4 text-accent" />
              <span>Download Resume (PDF)</span>
            </a>
            <a
              href="#contact"
              className="flex items-center justify-center gap-2 p-3 rounded-lg bg-accent/20 border border-accent/40 text-body font-medium text-text-primary hover:bg-accent/30 transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <span>Contact & Profiles</span>
              <ArrowUpRight className="w-4 h-4 text-accent" />
            </a>
          </div>
        </div>
      </div>
    </header>
  )
}