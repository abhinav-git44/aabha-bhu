'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Users, BedDouble, Search, ChevronDown } from 'lucide-react'

const ROOM_TYPES = ['All Room Types', 'Standard Room', 'Deluxe Room', 'Executive Suite']
const GUEST_OPTIONS = ['1 Adult', '2 Adults', '3 Adults', '4 Adults', '2 Adults + 1 Child', '2 Adults + 2 Children']

function SelectField({
  label, icon: Icon, value, onChange, options,
}: {
  label: string
  icon: React.ElementType
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
        <Icon size={11} className="text-gold" />
        {label}
      </label>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-luxury appearance-none pr-9 cursor-pointer text-sm"
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
      </div>
    </div>
  )
}

function DateField({
  label, value, onChange, min,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  min?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-400 uppercase tracking-[0.18em]">
        <Calendar size={11} className="text-gold" />
        {label}
      </label>
      <input
        type="date"
        value={value}
        min={min || new Date().toISOString().split('T')[0]}
        onChange={(e) => onChange(e.target.value)}
        className="input-luxury text-sm cursor-pointer"
      />
    </div>
  )
}

export default function SearchSection() {
  const router = useRouter()
  const today  = new Date().toISOString().split('T')[0]

  const [checkIn,   setCheckIn]   = useState('')
  const [checkOut,  setCheckOut]  = useState('')
  const [guests,    setGuests]    = useState('2 Adults')
  const [roomType,  setRoomType]  = useState('All Room Types')

  const handleSearch = () => {
    const params = new URLSearchParams({ checkIn, checkOut, guests, roomType })
    router.push(`/rooms?${params}`)
  }

  return (
    <section className="relative z-20 -mt-16 px-4 md:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-luxury p-6 md:p-8 border border-gray-50">

          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 bg-gradient-to-b from-primary to-gold rounded-full" />
            <div>
              <h2 className="font-serif text-xl md:text-2xl font-bold text-primary">Check Availability</h2>
              <p className="text-gray-400 text-xs mt-0.5 tracking-wide">Find your perfect room for your stay at BHU</p>
            </div>
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
            <DateField
              label="Check In"
              value={checkIn}
              onChange={setCheckIn}
              min={today}
            />
            <DateField
              label="Check Out"
              value={checkOut}
              onChange={setCheckOut}
              min={checkIn || today}
            />
            <SelectField
              label="Guests"
              icon={Users}
              value={guests}
              onChange={setGuests}
              options={GUEST_OPTIONS}
            />
            <SelectField
              label="Room Type"
              icon={BedDouble}
              value={roomType}
              onChange={setRoomType}
              options={ROOM_TYPES}
            />
          </div>

          {/* Search CTA */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-400">
              <span className="text-primary font-medium">Free cancellation</span> up to 24 hours before check-in
            </p>
            <button
              onClick={handleSearch}
              className="btn-shimmer flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white px-10 py-3.5 rounded-lg text-sm font-semibold tracking-[0.15em] uppercase shadow-luxury hover:shadow-[0_12px_32px_rgba(128,0,32,0.35)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 w-full sm:w-auto"
            >
              <Search size={16} />
              Check Availability
            </button>
          </div>

          {/* Quick amenity badges */}
          <div className="mt-5 pt-5 border-t border-gray-50 flex flex-wrap gap-2">
            {['Free WiFi', 'AC Rooms', 'Room Service', 'Parking', 'Geyser', 'Campus Access'].map((tag) => (
              <span
                key={tag}
                className="text-[11px] bg-cream px-3 py-1 rounded-full text-gray-500 font-medium border border-gray-100"
              >
                ✓ {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
