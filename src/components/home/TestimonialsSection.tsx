'use client'

import { useState, useEffect, useCallback } from 'react'
import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

const TESTIMONIALS = [
  {
    name:        'Prof. Rajesh Kumar Sharma',
    role:        'Professor, IIT Kanpur',
    avatar:      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&q=80',
    rating:      5,
    review:      'AABHA BHU is undoubtedly the finest guest house I have stayed at within a university campus. The rooms are immaculate, the staff incredibly courteous, and waking up to the serene BHU campus view every morning is a privilege. I recommend it to every academic visitor to Varanasi.',
    date:        'March 2024',
    stay:        'Deluxe Room · 5 Nights',
  },
  {
    name:        'Dr. Anita Verma',
    role:        'Research Scholar, AIIMS Delhi',
    avatar:      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&q=80',
    rating:      5,
    review:      'From the moment I arrived, the hospitality was exceptional. The room was spacious, clean, and beautifully designed. The in-house food was delicious — especially the breakfast! Being on the BHU campus meant I could walk to the Vishwanath Temple and explore the ghats easily. A truly memorable stay.',
    date:        'January 2024',
    stay:        'Standard Room · 3 Nights',
  },
  {
    name:        'Mr. Suresh Agarwal',
    role:        'Retired IAS Officer, Lucknow',
    avatar:      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&q=80',
    rating:      5,
    review:      'We booked the Executive Suite for our family while attending our daughter\'s convocation at BHU. The experience was beyond expectations — luxurious rooms, prompt service, and a warm, homely atmosphere. The staff treated us like family. We will absolutely return for future visits.',
    date:        'December 2023',
    stay:        'Executive Suite · 2 Nights',
  },
  {
    name:        'Ms. Priya Nair',
    role:        'Corporate Trainer, Bengaluru',
    avatar:      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&q=80',
    rating:      5,
    review:      'I was attending a national seminar at BHU and AABHA Guest House was the most convenient and comfortable choice. The WiFi was excellent, the room quiet and well-maintained, and the location meant zero commute to the venue. A hidden gem that deserves far more recognition!',
    date:        'February 2024',
    stay:        'Deluxe Room · 4 Nights',
  },
]

export default function TestimonialsSection() {
  const [active, setActive] = useState(0)
  const { ref: secRef, isVisible: secVisible } = useScrollAnimation(0.1)

  const next = useCallback(() => setActive((p) => (p + 1) % TESTIMONIALS.length), [])
  const prev = () => setActive((p) => (p - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)

  useEffect(() => {
    const id = setInterval(next, 7000)
    return () => clearInterval(id)
  }, [next])

  const t = TESTIMONIALS[active]

  return (
    <section className="section-pad px-4 md:px-6 bg-white relative overflow-hidden">

      {/* Decorative BG text */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[180px] font-serif font-bold text-primary/[0.03] pointer-events-none select-none whitespace-nowrap"
        aria-hidden
      >
        AABHA
      </div>

      <div
        ref={secRef}
        className={`anim-fade-up ${secVisible ? 'visible' : ''} relative z-10 max-w-5xl mx-auto`}
      >
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-gold text-xs font-bold tracking-[0.35em] uppercase">Guest Voices</span>
          <h2 className="heading-serif text-4xl md:text-5xl text-primary mt-3 mb-4">
            What Our Guests Say
          </h2>
          <div className="luxury-divider max-w-[220px] mx-auto">
            <span className="text-gold text-lg">✦</span>
          </div>
        </div>

        {/* Main testimonial card */}
        <div className="relative bg-cream rounded-3xl p-8 md:p-12 shadow-card border border-gray-100 min-h-[300px]">

          {/* Large quote mark */}
          <Quote
            size={56}
            className="absolute top-6 right-8 text-primary/8 fill-primary/8"
          />

          {/* Stars */}
          <div className="flex gap-1 mb-6">
            {[...Array(t.rating)].map((_, i) => (
              <Star key={i} size={16} className="text-gold fill-gold" />
            ))}
          </div>

          {/* Review text */}
          <blockquote
            key={active}
            className="font-serif text-lg md:text-xl text-gray-700 leading-relaxed mb-8 italic animate-fade-in"
          >
            &quot;{t.review}&quot;
          </blockquote>

          {/* Guest info */}
          <div className="flex items-center gap-4">
            <img
              src={t.avatar}
              alt={t.name}
              className="w-14 h-14 rounded-full object-cover border-2 border-gold/40 shadow-md"
              loading="lazy"
            />
            <div>
              <p className="font-semibold text-primary text-sm">{t.name}</p>
              <p className="text-gray-400 text-xs">{t.role}</p>
              <p className="text-gold text-xs mt-0.5">{t.stay} · {t.date}</p>
            </div>
          </div>

          {/* Navigation arrows */}
          <div className="absolute top-1/2 -translate-y-1/2 -left-5 hidden md:flex">
            <button
              onClick={prev}
              className="w-10 h-10 bg-white rounded-full shadow-card flex items-center justify-center text-gray-400 hover:text-primary hover:shadow-card-hover transition-all"
            >
              <ChevronLeft size={18} />
            </button>
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 -right-5 hidden md:flex">
            <button
              onClick={next}
              className="w-10 h-10 bg-white rounded-full shadow-card flex items-center justify-center text-gray-400 hover:text-primary hover:shadow-card-hover transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Dot indicators + mobile arrows */}
        <div className="flex items-center justify-center gap-4 mt-7">
          <button onClick={prev} className="md:hidden p-2 text-gray-400 hover:text-primary">
            <ChevronLeft size={20} />
          </button>
          <div className="flex gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === active ? 'w-7 h-2 bg-primary' : 'w-2 h-2 bg-gray-200 hover:bg-gold'
                }`}
              />
            ))}
          </div>
          <button onClick={next} className="md:hidden p-2 text-gray-400 hover:text-primary">
            <ChevronRight size={20} />
          </button>
        </div>

        {/* Trust badges */}
        <div className="mt-10 flex flex-wrap justify-center gap-8 text-center">
          {[
            { value: '4.9/5', label: 'Average Rating' },
            { value: '500+',  label: 'Reviews' },
            { value: '98%',   label: 'Would Recommend' },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="font-serif text-2xl font-bold text-primary">{value}</p>
              <p className="text-gray-400 text-xs tracking-wide mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
