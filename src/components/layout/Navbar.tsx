'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Menu, X, Phone, Mail, ChevronDown,
  CalendarDays, User, LogOut,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'

const NAV_LINKS = [
  { href: '/',        label: 'Home' },
  { href: '/rooms',   label: 'Rooms' },
  { href: '/about',   label: 'About' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const router = useRouter()
  const [scrolled,    setScrolled]    = useState(false)
  const [mobileOpen,  setMobileOpen]  = useState(false)
  const [activeLink,  setActiveLink]  = useState('/')
  const [user,        setUser]        = useState<SupabaseUser | null>(null)
  const [userOpen,    setUserOpen]    = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Scroll handler
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  // Auth state
  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // Close user dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserOpen(false)
      }
    }
    if (userOpen) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [userOpen])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUserOpen(false)
    setMobileOpen(false)
    router.push('/')
    router.refresh()
  }

  const userInitial = user?.email?.charAt(0).toUpperCase() ?? '?'

  return (
    <>
      {/* ── Top Info Bar ─────────────────────────────── */}
      <div
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
        } bg-primary/90 backdrop-blur-sm border-b border-gold/20 hidden lg:block`}
      >
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between">
          <div className="flex items-center gap-6 text-white/80 text-xs tracking-wide">
            <a href="tel:+919876543210" className="flex items-center gap-1.5 hover:text-gold transition-colors">
              <Phone size={11} />
              +91 98765 43210
            </a>
            <a href="mailto:guesthouse@bhu.ac.in" className="flex items-center gap-1.5 hover:text-gold transition-colors">
              <Mail size={11} />
              guesthouse@bhu.ac.in
            </a>
          </div>
          <p className="text-white/60 text-xs tracking-widest">
            BANARAS HINDU UNIVERSITY, VARANASI — 221005
          </p>
        </div>
      </div>

      {/* ── Main Navbar ───────────────────────────────── */}
      <nav
        className={`fixed left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? 'top-0 bg-white/95 backdrop-blur-md shadow-[0_2px_30px_rgba(128,0,32,0.12)]'
            : 'top-8 lg:top-[38px] bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div
                className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                  scrolled
                    ? 'bg-primary shadow-md'
                    : 'bg-gold shadow-[0_0_20px_rgba(201,168,76,0.5)]'
                }`}
              >
                <span className="font-serif text-white font-bold text-xl leading-none">A</span>
                <span className={`absolute inset-0 rounded-full border-2 border-dashed transition-opacity duration-300 animate-spin-slow ${
                  scrolled ? 'border-gold/40' : 'border-white/40'
                }`} />
              </div>
              <div>
                <p className={`font-serif font-bold text-lg leading-none tracking-wide transition-colors duration-300 ${
                  scrolled ? 'text-primary' : 'text-white'
                }`}>
                  AABHA BHU
                </p>
                <p className={`text-[10px] tracking-[0.25em] font-medium uppercase transition-colors duration-300 ${
                  scrolled ? 'text-gold' : 'text-gold-light'
                }`}>
                  Guest House
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setActiveLink(link.href)}
                  className={`relative px-4 py-2 text-sm font-medium tracking-wide transition-colors duration-200 group ${
                    scrolled ? 'text-gray-700 hover:text-primary' : 'text-white/90 hover:text-gold'
                  }`}
                >
                  {link.label}
                  <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 bg-gold transition-all duration-300 ${
                    activeLink === link.href ? 'w-full' : 'w-0 group-hover:w-full'
                  }`} />
                </Link>
              ))}
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:flex items-center gap-4">
              {user ? (
                /* ── Logged-in user dropdown ── */
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setUserOpen(!userOpen)}
                    className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                      scrolled ? 'text-primary' : 'text-white'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                      scrolled ? 'bg-primary/10 border-primary/30' : 'bg-white/15 border-gold/40'
                    }`}>
                      <span className={`text-xs font-bold ${scrolled ? 'text-primary' : 'text-gold'}`}>
                        {userInitial}
                      </span>
                    </div>
                    <ChevronDown size={13} className={`transition-transform duration-200 ${userOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {userOpen && (
                    <div className="absolute right-0 top-full mt-3 w-52 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden">
                      <div className="px-4 py-2.5 border-b border-gray-100">
                        <p className="text-xs font-bold text-gray-800 truncate">{user.email}</p>
                        <p className="text-xs text-gray-400">Guest Account</p>
                      </div>
                      <Link
                        href="/dashboard"
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-cream hover:text-primary transition-colors"
                      >
                        <CalendarDays size={14} className="text-gold" /> My Bookings
                      </Link>
                      <Link
                        href="/dashboard/profile"
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-cream hover:text-primary transition-colors"
                      >
                        <User size={14} className="text-gold" /> My Profile
                      </Link>
                      <div className="border-t border-gray-100 my-1" />
                      <button
                        onClick={handleSignOut}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 w-full text-left transition-colors"
                      >
                        <LogOut size={14} /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/auth/login"
                  className={`text-sm font-medium transition-colors ${
                    scrolled ? 'text-primary hover:text-gold' : 'text-white/80 hover:text-white'
                  }`}
                >
                  Sign In
                </Link>
              )}
              <Link
                href="/booking"
                className="btn-shimmer bg-gold hover:bg-gold-dark text-white px-7 py-2.5 text-sm font-semibold tracking-[0.15em] uppercase rounded-sm shadow-gold transition-all hover:shadow-[0_8px_28px_rgba(201,168,76,0.45)] hover:-translate-y-0.5 active:translate-y-0"
              >
                Book Now
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              className={`lg:hidden p-2 rounded-md transition-colors ${
                scrolled ? 'text-primary' : 'text-white'
              }`}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* ── Mobile Menu ───────────────────────────── */}
        <div
          className={`lg:hidden transition-all duration-400 overflow-hidden ${
            mobileOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
          } bg-white border-t border-gray-100 shadow-xl`}
        >
          <div className="px-6 pt-4 pb-6 flex flex-col">
            {NAV_LINKS.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-gray-700 font-medium border-b border-gray-100 flex items-center justify-between hover:text-primary transition-colors"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {link.label}
                <ChevronDown size={14} className="text-gold -rotate-90" />
              </Link>
            ))}

            <div className="mt-5 flex flex-col gap-3">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 py-3 px-4 bg-cream text-primary rounded-sm font-semibold text-sm"
                  >
                    <CalendarDays size={15} /> My Bookings
                  </Link>
                  <Link
                    href="/dashboard/profile"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 py-3 px-4 border-2 border-gray-200 text-gray-700 rounded-sm font-semibold text-sm"
                  >
                    <User size={15} /> My Profile
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 py-3 px-4 border-2 border-red-200 text-red-500 rounded-sm font-semibold text-sm"
                  >
                    <LogOut size={15} /> Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/auth/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center border-2 border-primary text-primary py-3 font-semibold tracking-wider rounded-sm hover:bg-primary hover:text-white transition-all"
                >
                  Sign In
                </Link>
              )}
              <Link
                href="/booking"
                onClick={() => setMobileOpen(false)}
                className="text-center bg-gold text-white py-3 font-semibold tracking-wider rounded-sm hover:bg-gold-dark transition-all shadow-gold"
              >
                BOOK NOW
              </Link>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 flex flex-col gap-2 text-sm text-gray-500">
              <a href="tel:+919876543210" className="flex items-center gap-2 hover:text-primary">
                <Phone size={13} className="text-gold" /> +91 98765 43210
              </a>
              <a href="mailto:guesthouse@bhu.ac.in" className="flex items-center gap-2 hover:text-primary">
                <Mail size={13} className="text-gold" /> guesthouse@bhu.ac.in
              </a>
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}
