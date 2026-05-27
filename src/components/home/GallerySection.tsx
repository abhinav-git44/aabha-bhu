'use client'

import { useState } from 'react'
import Link from 'next/link'
import { X, ZoomIn, ArrowRight } from 'lucide-react'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

const GALLERY = [
  {
    src:  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=85',
    alt:  'Deluxe Room Interior',
    span: 'col-span-1 row-span-1',
  },
  {
    src:  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=85',
    alt:  'Executive Suite',
    span: 'col-span-1 row-span-2 md:col-span-2',
  },
  {
    src:  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=85',
    alt:  'Pool & Garden View',
    span: 'col-span-1 row-span-1',
  },
  {
    src:  'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=85',
    alt:  'Standard Room',
    span: 'col-span-1 row-span-1',
  },
  {
    src:  'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=85',
    alt:  'Restaurant & Dining',
    span: 'col-span-1 row-span-1',
  },
  {
    src:  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800&q=85',
    alt:  'Campus Gardens',
    span: 'col-span-1 md:col-span-2 row-span-1',
  },
]

export default function GallerySection() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation()
  const { ref: gridRef,   isVisible: gridVisible   } = useScrollAnimation(0.05)
  const [lightbox, setLightbox] = useState<string | null>(null)

  return (
    <section className="section-pad px-4 md:px-6 bg-cream">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div
          ref={headerRef}
          className={`text-center mb-12 anim-fade-up ${headerVisible ? 'visible' : ''}`}
        >
          <span className="text-gold text-xs font-bold tracking-[0.35em] uppercase">Visual Journey</span>
          <h2 className="heading-serif text-4xl md:text-5xl text-primary mt-3 mb-4">
            A Glimpse of <em className="not-italic gradient-text-gold">AABHA BHU</em>
          </h2>
          <div className="luxury-divider max-w-[220px] mx-auto mb-5">
            <span className="text-gold text-lg">✦</span>
          </div>
          <p className="text-gray-500 max-w-xl mx-auto text-sm leading-relaxed">
            Step inside and experience the elegance, serenity, and warmth that define every corner of our guest house.
          </p>
        </div>

        {/* Masonry-style Grid */}
        <div
          ref={gridRef}
          className={`anim-fade-up ${gridVisible ? 'visible' : ''} grid grid-cols-2 md:grid-cols-3 auto-rows-[200px] md:auto-rows-[220px] gap-4`}
        >
          {GALLERY.map((item, i) => (
            <div
              key={i}
              className={`${item.span} gallery-item relative overflow-hidden rounded-xl cursor-pointer group shadow-card`}
              style={{ transitionDelay: `${i * 80}ms` }}
              onClick={() => setLightbox(item.src)}
            >
              <img
                src={item.src}
                alt={item.alt}
                className="gallery-img w-full h-full object-cover"
                loading="lazy"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
              {/* Zoom icon */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                <div className="w-12 h-12 bg-gold/90 rounded-full flex items-center justify-center shadow-gold">
                  <ZoomIn size={20} className="text-white" />
                </div>
              </div>
              {/* Caption */}
              <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-400">
                <p className="text-white text-sm font-medium tracking-wide">{item.alt}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className={`anim-fade-up ${gridVisible ? 'visible' : ''} text-center mt-10`} style={{ transitionDelay: '0.5s' }}>
          <Link
            href="/gallery"
            className="inline-flex items-center gap-2 border-2 border-primary text-primary hover:bg-primary hover:text-white px-8 py-3 rounded-lg text-sm font-semibold tracking-wide transition-all duration-300 group"
          >
            View Full Gallery
            <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* ── Lightbox ─────────────────────────────────── */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-5 right-5 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            onClick={() => setLightbox(null)}
          >
            <X size={20} />
          </button>
          <img
            src={lightbox}
            alt="Gallery fullscreen"
            className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  )
}
