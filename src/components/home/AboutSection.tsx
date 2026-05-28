'use client'

import Link from 'next/link'
import { ArrowRight, GraduationCap, Trees, Clock, ShieldCheck } from 'lucide-react'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

const PILLARS = [
  { icon: GraduationCap, label: 'Est. 1916',       sub: 'BHU founded by\nPandit Madan Mohan Malaviya' },
  { icon: Trees,         label: '1,300+ Acres',    sub: 'Lush green campus\nin the heart of Varanasi' },
  { icon: Clock,         label: '25+ Years',        sub: 'Guest House serving\ndistinguished visitors' },
  { icon: ShieldCheck,   label: 'Trusted Stay',     sub: 'Chosen by academics,\nresearchers & dignitaries' },
]

export default function AboutSection() {
  const { ref: leftRef,   isVisible: leftVisible   } = useScrollAnimation()
  const { ref: rightRef,  isVisible: rightVisible  } = useScrollAnimation()
  const { ref: pillarsRef, isVisible: pillarsVisible } = useScrollAnimation(0.08)

  return (
    <section className="section-pad px-4 md:px-6 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto">

        {/* ── Top: Image + Story ─────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center mb-20">

          {/* Left — Image collage */}
          <div
            ref={leftRef}
            className={`anim-slide-right ${leftVisible ? 'visible' : ''} relative`}
          >
            {/* Main image */}
            <div className="relative rounded-2xl overflow-hidden shadow-luxury aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=900&q=85"
                alt="AABHA BHU Guest House exterior"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent" />
            </div>

            {/* Floating accent card */}
            <div className="absolute -bottom-5 -right-5 md:bottom-6 md:-right-8 bg-white rounded-xl shadow-card-hover p-5 max-w-[200px] border border-gray-50">
              <div className="flex items-center gap-2 mb-2">
                {[...Array(5)].map((_, i) => (
                  <span key={i} className="text-gold text-sm">★</span>
                ))}
              </div>
              <p className="text-gray-700 text-xs leading-relaxed italic font-serif">
                &quot;The warmth of BHU&apos;s culture comes alive in every corner of this guest house.&quot;
              </p>
              <p className="text-primary text-xs font-semibold mt-2">— Prof. Sharma, IIT Delhi</p>
            </div>

            {/* Decorative gold circle */}
            <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full border-4 border-dashed border-gold/25 animate-spin-slow pointer-events-none" />
          </div>

          {/* Right — Story text */}
          <div
            ref={rightRef}
            className={`anim-slide-left ${rightVisible ? 'visible' : ''}`}
          >
            <span className="text-gold text-xs font-bold tracking-[0.35em] uppercase">Our Story</span>

            <h2 className="heading-serif text-4xl md:text-5xl text-primary mt-3 mb-2 leading-tight">
              A Legacy of Hospitality <br />
              <em className="not-italic gradient-text-gold">at BHU&apos;s Heart</em>
            </h2>

            <div className="luxury-divider max-w-[160px] mt-1 mb-6">
              <span className="text-gold">✦</span>
            </div>

            <div className="space-y-4 text-gray-600 text-sm leading-7">
              <p>
                <strong className="text-primary font-semibold">AABHA BHU Guest House</strong> stands as a proud emblem of Banaras Hindu University&apos;s spirit of scholarly excellence and warm Indian hospitality. Located within the serene 1,300-acre campus of one of Asia&apos;s largest residential universities, we have been a cherished haven for academics, researchers, and distinguished guests for over two decades.
              </p>
              <p>
                Our guest house is thoughtfully designed to reflect the timeless grandeur of Varanasi — the world&apos;s oldest living city — while offering every modern comfort you would expect from a premium hospitality establishment. From the moment you step in, the subtle fragrance of sandalwood, the gentle sounds of campus life, and the warmth of our staff welcome you like family.
              </p>
              <p>
                Whether you are attending a conference, visiting a loved one on campus, or simply exploring the cultural and spiritual heritage of Kashi — AABHA BHU is your perfect base.
              </p>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <Link
                href="/about"
                className="btn-shimmer inline-flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-lg text-sm font-semibold tracking-wide shadow-luxury hover:bg-primary-dark hover:-translate-y-0.5 transition-all duration-300 group"
              >
                Discover Our Story
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 border-2 border-gold/60 text-primary hover:border-gold px-8 py-3.5 rounded-lg text-sm font-semibold tracking-wide transition-all duration-300"
              >
                View Gallery
              </Link>
            </div>
          </div>
        </div>

        {/* ── Pillars / Stats row ───────────────────── */}
        <div
          ref={pillarsRef}
          className={`anim-fade-up ${pillarsVisible ? 'visible' : ''} grid grid-cols-2 md:grid-cols-4 gap-5`}
        >
          {PILLARS.map(({ icon: Icon, label, sub }, i) => (
            <div
              key={label}
              className={`anim-fade-up ${pillarsVisible ? 'visible' : ''} group text-center p-6 rounded-xl border border-gray-100 hover:border-gold/40 hover:shadow-gold bg-cream transition-all duration-300 cursor-default`}
              style={{ transitionDelay: `${i * 100}ms` }}
            >
              <div className="w-12 h-12 rounded-full bg-primary/8 flex items-center justify-center mx-auto mb-4 group-hover:bg-gold/15 transition-colors">
                <Icon size={22} className="text-primary group-hover:text-gold transition-colors" />
              </div>
              <p className="font-serif text-xl font-bold text-primary mb-1">{label}</p>
              <p className="text-gray-400 text-xs leading-relaxed whitespace-pre-line">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
