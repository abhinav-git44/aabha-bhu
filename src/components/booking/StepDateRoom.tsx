'use client'

import { useState } from 'react'
import { Calendar, Users, BedDouble, Search, AlertCircle, Check, ChevronDown, Wifi, Wind, Tv, Maximize2 } from 'lucide-react'
import type { Room } from '@/types'

interface Props {
  initialCheckIn:   string
  initialCheckOut:  string
  initialAdults:    number
  initialChildren:  number
  initialRoomId:    string | null
  onComplete: (
    room: Room,
    checkIn: string,
    checkOut: string,
    adults: number,
    children: number,
    pricing: { subtotal: number; gstAmount: number; totalAmount: number; totalNights: number }
  ) => void
}

type AvailResult = {
  available: boolean
  room?: Room
  pricing?: { nights: number; price_per_night: number; subtotal: number; gst_amount: number; total: number }
  reason?: string
}

export default function StepDateRoom({
  initialCheckIn, initialCheckOut, initialAdults, initialChildren, initialRoomId, onComplete,
}: Props) {
  const today    = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().split('T')[0]

  const [checkIn,    setCheckIn]    = useState(initialCheckIn  || today)
  const [checkOut,   setCheckOut]   = useState(initialCheckOut || tomorrow)
  const [adults,     setAdults]     = useState(initialAdults   || 2)
  const [children,   setChildren]   = useState(initialChildren || 0)
  const [roomId,     setRoomId]     = useState(initialRoomId   || '')
  const [rooms,      setRooms]      = useState<Room[]>([])
  const [result,     setResult]     = useState<AvailResult | null>(null)
  const [loading,    setLoading]    = useState(false)
  const [fetchedAll, setFetchedAll] = useState(false)
  const [error,      setError]      = useState('')

  // Load all rooms (first time)
  async function loadRooms() {
    if (fetchedAll) return
    const res  = await fetch('/api/rooms')
    const json = await res.json()
    if (json.data) { setRooms(json.data); setFetchedAll(true) }
  }

  async function checkAvailability() {
    setError('')
    setResult(null)

    if (!roomId) { setError('Please select a room type first'); return }
    if (!checkIn || !checkOut) { setError('Please select both check-in and check-out dates'); return }
    if (new Date(checkOut) <= new Date(checkIn)) {
      setError('Check-out date must be after check-in date'); return
    }

    setLoading(true)
    try {
      const res  = await fetch('/api/availability', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ room_id: roomId, check_in: checkIn, check_out: checkOut }),
      })
      const json = await res.json()
      setResult(json)
    } catch {
      setError('Network error — please try again')
    } finally {
      setLoading(false)
    }
  }

  function handleProceed() {
    if (!result?.available || !result.room || !result.pricing) return
    onComplete(
      result.room as Room,
      checkIn,
      checkOut,
      adults,
      children,
      {
        subtotal:     result.pricing.subtotal,
        gstAmount:    result.pricing.gst_amount,
        totalAmount:  result.pricing.total,
        totalNights:  result.pricing.nights,
      }
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading-serif text-2xl text-primary font-bold">Select Your Dates & Room</h2>
        <p className="text-gray-500 text-sm mt-1">Choose your stay period and preferred room type</p>
      </div>

      {/* Date + Guest grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Check-in */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Calendar size={11} className="text-gold" /> Check-in Date
          </label>
          <input
            type="date"
            value={checkIn}
            min={today}
            onChange={(e) => { setCheckIn(e.target.value); setResult(null) }}
            className="input-luxury text-sm"
          />
        </div>

        {/* Check-out */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Calendar size={11} className="text-gold" /> Check-out Date
          </label>
          <input
            type="date"
            value={checkOut}
            min={checkIn || tomorrow}
            onChange={(e) => { setCheckOut(e.target.value); setResult(null) }}
            className="input-luxury text-sm"
          />
        </div>

        {/* Adults */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Users size={11} className="text-gold" /> Adults
          </label>
          <div className="relative">
            <select
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="input-luxury text-sm appearance-none pr-8"
            >
              {[1,2,3,4].map((n) => (
                <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Children */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Users size={11} className="text-gold" /> Children <span className="text-gray-400 normal-case">(under 12)</span>
          </label>
          <div className="relative">
            <select
              value={children}
              onChange={(e) => setChildren(Number(e.target.value))}
              className="input-luxury text-sm appearance-none pr-8"
            >
              {[0,1,2,3].map((n) => (
                <option key={n} value={n}>{n} {n === 1 ? 'Child' : 'Children'}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Room selector */}
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <BedDouble size={11} className="text-gold" /> Select Room
        </label>
        <div
          className="relative"
          onClick={loadRooms}
        >
          <select
            value={roomId}
            onChange={(e) => { setRoomId(e.target.value); setResult(null) }}
            className="input-luxury text-sm appearance-none pr-8"
          >
            <option value="">— Choose a room type —</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.room_number} — {(r as any).room_categories?.name ?? ''} · ₹{r.price_per_night.toLocaleString('en-IN')}/night
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>
        {rooms.length === 0 && (
          <button
            type="button"
            onClick={loadRooms}
            className="mt-2 text-xs text-primary hover:text-gold underline transition-colors"
          >
            Click here to load available rooms
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
          <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Check Availability Button */}
      <button
        onClick={checkAvailability}
        disabled={loading || !roomId}
        className="btn-shimmer w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white py-3.5 rounded-lg text-sm font-semibold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-luxury hover:-translate-y-0.5"
      >
        {loading ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Checking Availability...
          </>
        ) : (
          <>
            <Search size={16} />
            Check Availability
          </>
        )}
      </button>

      {/* Availability Result */}
      {result && (
        <div className={`rounded-xl border p-5 transition-all ${
          result.available
            ? 'border-green-200 bg-green-50'
            : 'border-red-200 bg-red-50'
        }`}>
          {result.available && result.room && result.pricing ? (
            <div className="space-y-4">
              {/* Available badge */}
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                  <Check size={14} className="text-white" strokeWidth={3} />
                </div>
                <span className="text-green-700 font-semibold text-sm">
                  Room available for your selected dates!
                </span>
              </div>

              {/* Room mini-card */}
              <div className="bg-white rounded-lg p-4 border border-green-100">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-gold text-xs font-bold tracking-wider uppercase">
                      {(result.room as any).room_categories?.name ?? 'Room'}
                    </p>
                    <p className="font-serif text-lg font-bold text-gray-900 mt-0.5">
                      Room {result.room.room_number}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      Up to {result.room.max_adults} adults · {result.room.max_children} children
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-xl font-bold text-primary">
                      ₹{result.pricing.price_per_night.toLocaleString('en-IN')}
                    </p>
                    <p className="text-gray-400 text-xs">per night</p>
                  </div>
                </div>

                {/* Pricing preview */}
                <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-gray-400 text-xs">Nights</p>
                    <p className="font-bold text-gray-800">{result.pricing.nights}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">+ GST</p>
                    <p className="font-bold text-gray-800">₹{result.pricing.gst_amount.toLocaleString('en-IN')}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs">Total</p>
                    <p className="font-bold text-primary">₹{result.pricing.total.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              </div>

              {/* Proceed button */}
              <button
                onClick={handleProceed}
                className="btn-shimmer w-full bg-gold hover:bg-gold-dark text-white py-3.5 rounded-lg text-sm font-semibold tracking-wider transition-all shadow-gold hover:-translate-y-0.5"
              >
                Continue to Guest Details →
              </button>
            </div>
          ) : (
            <div className="flex items-start gap-2">
              <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-red-600 text-sm">
                {result.reason ?? 'Room is not available for the selected dates.'}
                {' '}Please try different dates or another room.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
