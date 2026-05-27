'use client'

import {
  Wifi, Wind, Tv, Coffee, Car, Utensils, Phone, Shield,
  BookOpen, Bike, Waves, Sun, Camera, Clock, Leaf, Dumbbell,
} from 'lucide-react'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

const FACILITIES = [
  { icon: Wifi,     label: 'High-Speed WiFi',    desc: 'Complimentary 100 Mbps in all rooms' },
  { icon: Wind,     label: 'Central AC',          desc: 'Climate-controlled rooms year-round' },
  { icon: Utensils, label: 'In-House Restaurant', desc: 'Veg & non-veg Indian & continental' },
  { icon: Car,      label: 'Ample Parking',       desc: 'Secure covered parking for guests' },
  { icon: Phone,    label: '24/7 Room Service',   desc: 'Round-the-clock concierge assistance' },
  { icon: Shield,   label: 'CCTV Security',       desc: 'Campus and premises fully monitored' },
  { icon: Coffee,   label: 'Tea / Coffee Lounge', desc: 'Complimentary morning tea service' },
  { icon: BookOpen, label: 'Library Access',      desc: "Access to BHU's renowned central library" },
  { icon: Bike,     label: 'Campus Cycling',      desc: 'Bicycle rental to explore the campus' },
  { icon: Sun,      label: 'Rooftop Terrace',     desc: 'Scenic views of the BHU campus skyline' },
  { icon: Leaf,     label: 'Garden & Lawns',      desc: 'Serene outdoor spaces for relaxation' },
  { icon: Clock,    label: 'Express Laundry',     desc: 'Same-day laundry & dry cleaning' },
]

export default function FacilitiesSection() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation()
  const { ref: gridRef,   isVisible: gridVisible   } = useScrollAnimation(0.05)

  return (
    <section className="section-pad px-4 md:px-6 relative overflow-hidden bg-gradient-luxury noise">

      {/* Decorative circles */}
      <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full border border-gold/10 pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-60 h-60 rounded-full border border-gold/10 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-gold/5 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* Header */}
        <div
          ref={headerRef}
          className={`text-center mb-14 anim-fade-up ${headerVisible ? 'visible' : ''}`}
        >
          <span className="text-gold text-xs font-bold tracking-[0.35em] uppercase">World-Class Amenities</span>
          <h2 className="heading-serif text-4xl md:text-5xl text-white mt-3 mb-4">
            Every Comfort,<br />
            <em className="not-italic gradient-text-gold">Thoughtfully Provided</em>
          </h2>
          <div className="luxury-divider max-w-[220px] mx-auto mb-5">
            <span className="text-gold text-lg">✦</span>
          </div>
          <p className="text-white/60 max-w-xl mx-auto text-sm leading-relaxed">
            From high-speed internet to campus library access — every facility at AABHA BHU is curated to make your stay exceptional.
          </p>
        </div>

        {/* Facilities Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
        >
          {FACILITIES.map(({ icon: Icon, label, desc }, i) => (
            <div
              key={label}
              className={`anim-fade-up ${gridVisible ? 'visible' : ''} group`}
              style={{ transitionDelay: `${i * 55}ms` }}
            >
              <div className="relative p-5 rounded-xl border border-white/10 hover:border-gold/40 bg-white/5 hover:bg-white/10 backdrop-blur-sm transition-all duration-300 cursor-default h-full">
                {/* Icon */}
                <div className="w-11 h-11 rounded-lg bg-gold/15 group-hover:bg-gold/25 flex items-center justify-center mb-3 transition-colors duration-300">
                  <Icon size={20} className="text-gold" />
                </div>
                {/* Text */}
                <p className="text-white font-semibold text-sm mb-1">{label}</p>
                <p className="text-white/50 text-xs leading-relaxed group-hover:text-white/70 transition-colors">{desc}</p>

                {/* Hover accent line */}
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-gold rounded-b-xl scale-x-0 group-hover:scale-x-100 transition-transform duration-400 origin-left" />
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className={`anim-fade-up ${gridVisible ? 'visible' : ''} text-center mt-12`} style={{ transitionDelay: '0.7s' }}>
          <p className="text-white/50 text-sm">
            All facilities are complimentary for in-house guests. Some services may be chargeable.
          </p>
        </div>
      </div>
    </section>
  )
}
