'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { ChevronDown, MapPin, Star, Users, Award, ChevronLeft, ChevronRight } from 'lucide-react'

const SLIDES = [
  {
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920&q=85',
    tag:   'Discover Tranquility',
    title: 'Where Heritage Meets\nModern Luxury',
    sub:   'Nestled in the lush 1,300-acre campus of India\'s most celebrated university — a sanctuary unlike any other.',
  },
  {
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1920&q=85',
    tag:   'Premium Comfort',
    title: 'Refined Rooms\nTimeless Elegance',
    sub:   'Every room is a carefully curated blend of comfort, style, and the warmth of Banarasi hospitality.',
  },
  {
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1920&q=85',
    tag:   'Exceptional Experience',
    title: 'Your Perfect Stay\nat the Heart of BHU',
    sub:   'From academic visitors to distinguished guests — we craft an experience worthy of BHU\'s legacy.',
  },
]

const STATS = [
  { icon: Star,  value: '4.9', label: 'Guest Rating',    suffix: '/5' },
  { icon: Users, value: '12K', label: 'Happy Guests',    suffix: '+' },
  { icon: Award, value: '25',  label: 'Years Excellence', suffix: '+' },
]

export default function HeroSection() {
  const [current,   setCurrent]   = useState(0)
  const [animating, setAnimating] = useState(false)
  const [loaded,    setLoaded]    = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 100)
    return () => clearTimeout(t)
  }, [])

  const goTo = useCallback((index: number) => {
    if (animating) return
    setAnimating(true)
    setCurrent(index)
    setTimeout(() => setAnimating(false), 700)
  }, [animating])

  const prev = () => goTo((current - 1 + SLIDES.length) % SLIDES.length)
  const next = useCallback(() => goTo((current + 1) % SLIDES.length), [current, goTo])

  useEffect(() => {
    const id = setInterval(next, 5500)
    return () => clearInterval(id)
  }, [next])

  const slide = SLIDES[current]

  return (
    <section className="relative h-screen min-h-[680px] flex items-center justify-center overflow-hidden">

      {/* ── Background Slideshow ─────────────────────── */}
      {SLIDES.map((s, i) => (
        <div
          key={i}
          aria-hidden={i !== current}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${
            i === current ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ backgroundImage: `url(${s.image})` }}
        />
      ))}

      {/* ── Overlays ─────────────────────────────────── */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/35 to-black/75" />
      <div className="absolute inset-0 bg-gradient-to-r from-primary/50 via-transparent to-transparent" />

      {/* Decorative motif pattern */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A84C' fill-opacity='1' fill-rule='evenodd'%3E%3Cpath d='M40 0 L42 18 L54 6 L44 20 L62 18 L48 26 L62 34 L44 32 L54 46 L42 34 L40 52 L38 34 L26 46 L36 32 L18 34 L32 26 L18 18 L36 20 L26 6 L38 18Z' opacity='0.5'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '80px 80px',
        }}
      />

      {/* ── Main Content ──────────────────────────────── */}
      <div className="relative z-10 text-center px-5 max-w-5xl mx-auto w-full">

        {/* Location badge */}
        <div
          className={`inline-flex items-center gap-2 glass text-gold border border-gold/30 px-5 py-2 rounded-full text-sm font-medium mb-7 transition-all duration-700 ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <MapPin size={13} />
          <span className="tracking-wide">{slide.tag} · Banaras Hindu University</span>
        </div>

        {/* Heading */}
        <h1
          key={`title-${current}`}
          className={`heading-serif text-5xl md:text-6xl lg:text-7xl text-white mb-6 leading-[1.1] transition-all duration-700 ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{ transitionDelay: '0.1s' }}
        >
          {slide.title.split('\n').map((line, i) => (
            <span key={i} className="block">
              {i === 1 ? (
                <em className="not-italic gradient-text-gold">{line}</em>
              ) : line}
            </span>
          ))}
        </h1>

        {/* Subheading */}
        <p
          key={`sub-${current}`}
          className={`text-white/75 text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed transition-all duration-700 ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{ transitionDelay: '0.2s' }}
        >
          {slide.sub}
        </p>

        {/* CTA Buttons */}
        <div
          className={`flex flex-col sm:flex-row gap-4 justify-center transition-all duration-700 ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{ transitionDelay: '0.3s' }}
        >
          <Link
            href="/rooms"
            className="btn-shimmer inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-white px-10 py-4 text-sm font-semibold tracking-[0.18em] uppercase shadow-gold hover:shadow-[0_12px_32px_rgba(201,168,76,0.5)] hover:-translate-y-0.5 transition-all duration-300"
          >
            Explore Rooms
          </Link>
          <Link
            href="/booking"
            className="inline-flex items-center justify-center gap-2 border-2 border-white/50 hover:border-gold text-white hover:text-gold px-10 py-4 text-sm font-semibold tracking-[0.18em] uppercase backdrop-blur-sm hover:bg-white/10 transition-all duration-300"
          >
            Book Your Stay
          </Link>
        </div>

        {/* Stats */}
        <div
          className={`flex justify-center gap-8 md:gap-16 mt-14 transition-all duration-700 ${
            loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
          style={{ transitionDelay: '0.45s' }}
        >
          {STATS.map(({ icon: Icon, value, label, suffix }) => (
            <div key={label} className="text-center group">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <Icon size={15} className="text-gold" />
                <span className="font-serif text-3xl font-bold text-white">
                  {value}
                  <span className="text-gold text-xl">{suffix}</span>
                </span>
              </div>
              <p className="text-white/55 text-xs tracking-[0.2em] uppercase">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Slide Controls ────────────────────────────── */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 glass rounded-full flex items-center justify-center text-white hover:text-gold hover:border-gold border border-white/20 transition-all"
      >
        <ChevronLeft size={18} />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 glass rounded-full flex items-center justify-center text-white hover:text-gold hover:border-gold border border-white/20 transition-all"
      >
        <ChevronRight size={18} />
      </button>

      {/* ── Slide Dots ───────────────────────────────── */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-1.5 rounded-full transition-all duration-400 ${
              i === current ? 'w-8 bg-gold' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>

      {/* ── Scroll Indicator ─────────────────────────── */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-white/50 animate-bounce">
        <span className="text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <ChevronDown size={16} />
      </div>

      {/* ── Gold bottom border accent ─────────────────── */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-gold z-20" />
    </section>
  )
}
