'use client'

import Link from 'next/link'
import { Star, Users, Maximize2, Wifi, Wind, Tv, Coffee, ArrowRight, Check } from 'lucide-react'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

const ROOMS = [
  {
    id:          '1',
    name:        'Standard Room',
    category:    'Standard',
    tagline:     'Comfortable & Cozy',
    price:       2500,
    size:        '280 sq ft',
    capacity:    2,
    rating:      4.7,
    reviews:     124,
    badge:       null as string | null,
    badgeColor:  '',
    image:       'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800&q=85',
    amenities:   ['Free WiFi', 'Air Conditioning', 'LED TV', 'Hot Water'],
    description: 'A thoughtfully appointed room with all the essentials for a productive and restful stay in the heart of BHU campus.',
    highlight:   'Campus garden view',
  },
  {
    id:          '2',
    name:        'Deluxe Room',
    category:    'Deluxe',
    tagline:     'Space & Sophistication',
    price:       4000,
    size:        '380 sq ft',
    capacity:    2,
    rating:      4.9,
    reviews:     87,
    badge:       'Most Popular',
    badgeColor:  'bg-primary',
    image:       'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&q=85',
    amenities:   ['Free WiFi', 'Air Conditioning', 'Smart TV', 'Mini Fridge'],
    description: 'Spacious and elegantly furnished, offering premium comfort with scenic campus views and superior amenities.',
    highlight:   'Premium campus view',
  },
  {
    id:          '3',
    name:        'Executive Suite',
    category:    'Suite',
    tagline:     'The Pinnacle of Luxury',
    price:       6500,
    size:        '550 sq ft',
    capacity:    3,
    rating:      5.0,
    reviews:     45,
    badge:       'Premium',
    badgeColor:  'bg-gold',
    image:       'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&q=85',
    amenities:   ['Free WiFi', 'Air Conditioning', 'Smart TV', 'Kitchenette'],
    description: 'Our finest accommodation — a private suite with a sitting area, premium furnishings, and every luxury detail attended to.',
    highlight:   'Panoramic BHU view',
  },
]

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  'Free WiFi':       <Wifi size={12} />,
  'Air Conditioning':<Wind size={12} />,
  'Smart TV':        <Tv size={12} />,
  'LED TV':          <Tv size={12} />,
  'Mini Fridge':     <Coffee size={12} />,
  'Kitchenette':     <Coffee size={12} />,
  'Hot Water':       <Coffee size={12} />,
}

function RoomCard({ room, delay }: { room: typeof ROOMS[0]; delay: number }) {
  const { ref, isVisible } = useScrollAnimation(0.1)

  return (
    <div
      ref={ref}
      className={`anim-fade-up ${isVisible ? 'visible' : ''}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <article className="room-card bg-white rounded-2xl overflow-hidden shadow-card group h-full flex flex-col">

        {/* Image */}
        <div className="relative h-60 overflow-hidden flex-shrink-0">
          <img
            src={room.image}
            alt={room.name}
            className="gallery-img w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-400" />

          {room.badge && (
            <div className={`absolute top-4 left-4 ${room.badgeColor} text-white text-[10px] font-bold tracking-[0.2em] uppercase px-3 py-1 rounded-full shadow-md`}>
              {room.badge}
            </div>
          )}

          <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-sm">
            <Star size={11} className="text-gold fill-gold" />
            <span className="text-xs font-bold text-gray-800">{room.rating}</span>
            <span className="text-xs text-gray-400">({room.reviews})</span>
          </div>

          <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="text-white/90 text-xs font-medium tracking-wide">
              ✦ {room.highlight}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-gold text-[10px] font-bold tracking-[0.25em] uppercase mb-0.5">{room.category}</p>
              <h3 className="font-serif text-xl font-bold text-gray-900">{room.name}</h3>
              <p className="text-gray-400 text-xs italic mt-0.5">{room.tagline}</p>
            </div>
            <div className="text-right flex-shrink-0 ml-3">
              <p className="font-serif text-2xl font-bold text-primary">
                ₹{room.price.toLocaleString('en-IN')}
              </p>
              <p className="text-gray-400 text-xs">per night</p>
            </div>
          </div>

          <p className="text-gray-500 text-sm leading-relaxed mb-4 flex-1">{room.description}</p>

          {/* Meta */}
          <div className="flex items-center gap-4 text-gray-400 text-xs mb-4">
            <span className="flex items-center gap-1">
              <Maximize2 size={12} className="text-gold" /> {room.size}
            </span>
            <span className="flex items-center gap-1">
              <Users size={12} className="text-gold" /> Up to {room.capacity} guests
            </span>
          </div>

          {/* Amenities */}
          <div className="flex flex-wrap gap-1.5 mb-5">
            {room.amenities.map((a) => (
              <span key={a} className="flex items-center gap-1 bg-cream text-gray-600 text-[11px] px-2 py-1 rounded-full border border-gray-100">
                <span className="text-gold">{AMENITY_ICONS[a] || <Check size={10} />}</span>
                {a}
              </span>
            ))}
          </div>

          {/* CTAs */}
          <div className="flex gap-2.5 mt-auto">
            <Link
              href={`/rooms/${room.id}`}
              className="flex-1 border-2 border-primary/70 text-primary hover:bg-primary hover:text-white hover:border-primary text-center py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200"
            >
              View Details
            </Link>
            <Link
              href={`/booking?roomId=${room.id}`}
              className="btn-shimmer flex-1 bg-gold hover:bg-gold-dark text-white text-center py-2.5 rounded-lg text-xs font-semibold tracking-wide shadow-gold hover:shadow-[0_8px_24px_rgba(201,168,76,0.45)] transition-all duration-200"
            >
              Book Now
            </Link>
          </div>
        </div>
      </article>
    </div>
  )
}

export default function FeaturedRooms() {
  const { ref: headerRef, isVisible: headerVisible } = useScrollAnimation()

  return (
    <section className="section-pad px-4 md:px-6 bg-cream">
      <div className="max-w-7xl mx-auto">

        {/* Section Header */}
        <div
          ref={headerRef}
          className={`text-center mb-14 anim-fade-up ${headerVisible ? 'visible' : ''}`}
        >
          <span className="text-gold text-xs font-bold tracking-[0.35em] uppercase">Our Accommodations</span>
          <h2 className="heading-serif text-4xl md:text-5xl text-primary mt-3 mb-4">
            Rooms & Suites
          </h2>
          <div className="luxury-divider max-w-[220px] mx-auto mb-5">
            <span className="text-gold text-lg">✦</span>
          </div>
          <p className="text-gray-500 max-w-xl mx-auto text-sm leading-relaxed">
            Each space is thoughtfully designed to offer the perfect blend of comfort, elegance, and the warmth of genuine hospitality.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {ROOMS.map((room, i) => (
            <RoomCard key={room.id} room={room} delay={i * 120} />
          ))}
        </div>

        {/* View All */}
        <div className="text-center mt-12">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-2 text-primary hover:text-gold font-semibold text-sm transition-colors duration-200 group"
          >
            View All Room Types
            <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform duration-200" />
          </Link>
        </div>
      </div>
    </section>
  )
}
