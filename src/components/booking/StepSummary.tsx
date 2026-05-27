'use client'

import { format } from 'date-fns'
import {
  BedDouble, Calendar, Users, MapPin, CreditCard,
  ArrowLeft, AlertCircle, Loader2, Wifi, Wind, Tv,
} from 'lucide-react'
import type { BookingDraft } from '@/types'

interface Props {
  draft:         BookingDraft
  onConfirm:     () => Promise<void>
  onBack:        () => void
  loading:       boolean
  error:         string | null
}

function Row({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`flex justify-between items-center py-2.5 border-b border-gray-100 last:border-0 ${highlight ? 'bg-cream -mx-4 px-4 rounded-lg' : ''}`}>
      <span className="text-sm text-gray-500">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? 'text-primary font-bold' : 'text-gray-800'}`}>
        {value}
      </span>
    </div>
  )
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  'WiFi':    <Wifi size={12} />,
  'AC':      <Wind size={12} />,
  'TV':      <Tv  size={12} />,
}

export default function StepSummary({ draft, onConfirm, onBack, loading, error }: Props) {
  const { room, checkIn, checkOut, numAdults, numChildren,
    guestName, guestEmail, guestPhone, idType, purposeOfVisit,
    totalNights, subtotal, gstAmount, totalAmount } = draft

  const formattedIn  = checkIn  ? format(new Date(checkIn),  'd MMMM yyyy') : '—'
  const formattedOut = checkOut ? format(new Date(checkOut), 'd MMMM yyyy') : '—'

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading-serif text-2xl text-primary font-bold">Booking Summary</h2>
        <p className="text-gray-500 text-sm mt-1">
          Review all details before proceeding to payment.
        </p>
      </div>

      {/* Room Card */}
      {room && (
        <div className="rounded-xl border border-gray-200 overflow-hidden">
          {room.images?.[0] && (
            <div className="h-40 overflow-hidden">
              <img
                src={room.images[0]}
                alt={room.room_number}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gold text-[10px] font-bold tracking-widest uppercase">
                  {(room as any).room_categories?.name ?? 'Room'}
                </p>
                <p className="font-serif text-xl font-bold text-gray-900 mt-0.5">Room {room.room_number}</p>
                {room.floor && (
                  <p className="text-gray-400 text-xs flex items-center gap-1 mt-0.5">
                    <MapPin size={10} /> Floor {room.floor}, BHU Guest House
                  </p>
                )}
              </div>
              <div className="text-right">
                <p className="font-serif text-xl font-bold text-primary">
                  ₹{room.price_per_night.toLocaleString('en-IN')}
                </p>
                <p className="text-gray-400 text-xs">per night</p>
              </div>
            </div>
            {/* Amenities */}
            {room.amenities?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {room.amenities.slice(0, 6).map((a: string) => (
                  <span key={a} className="flex items-center gap-1 text-[11px] bg-cream px-2 py-1 rounded-full text-gray-600 border border-gray-100">
                    <span className="text-gold">{AMENITY_ICONS[a]}</span>
                    {a}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stay Details */}
      <div className="bg-cream rounded-xl p-4 border border-gray-100">
        <p className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-1.5 mb-3">
          <Calendar size={11} /> Stay Details
        </p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Check-in</p>
            <p className="font-semibold text-gray-800">{formattedIn}</p>
            <p className="text-gray-400 text-xs">From 12:00 PM</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Check-out</p>
            <p className="font-semibold text-gray-800">{formattedOut}</p>
            <p className="text-gray-400 text-xs">By 11:00 AM</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Duration</p>
            <p className="font-semibold text-gray-800">{totalNights} night{totalNights !== 1 ? 's' : ''}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Guests</p>
            <p className="font-semibold text-gray-800">
              {numAdults} Adult{numAdults !== 1 ? 's' : ''}
              {numChildren > 0 && ` + ${numChildren} Child${numChildren !== 1 ? 'ren' : ''}`}
            </p>
          </div>
        </div>
      </div>

      {/* Guest Info */}
      <div className="bg-cream rounded-xl p-4 border border-gray-100">
        <p className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-1.5 mb-3">
          <Users size={11} /> Guest Information
        </p>
        <div className="space-y-0">
          <Row label="Name"       value={guestName  || '—'} />
          <Row label="Email"      value={guestEmail || '—'} />
          <Row label="Phone"      value={guestPhone ? `+91 ${guestPhone}` : '—'} />
          <Row label="ID Proof"   value={idType?.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()) ?? '—'} />
          <Row label="Purpose"    value={purposeOfVisit || '—'} />
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="rounded-xl border border-gray-200 overflow-hidden">
        <div className="bg-cream px-4 py-3 border-b border-gray-100">
          <p className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-1.5">
            <CreditCard size={11} /> Price Breakdown
          </p>
        </div>
        <div className="p-4 space-y-0">
          <Row
            label={`Room charges (₹${room?.price_per_night.toLocaleString('en-IN')} × ${totalNights} night${totalNights !== 1 ? 's' : ''})`}
            value={`₹${subtotal.toLocaleString('en-IN')}`}
          />
          <Row label="GST (12%)" value={`₹${gstAmount.toLocaleString('en-IN')}`} />
        </div>
        <div className="bg-primary px-4 py-3 flex justify-between items-center">
          <span className="text-white font-bold text-sm tracking-wide">TOTAL PAYABLE</span>
          <span className="font-serif text-2xl font-bold text-gold">
            ₹{totalAmount.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Policies reminder */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-700 leading-relaxed space-y-1">
        <p className="font-semibold text-amber-800">📋 Before you pay:</p>
        <p>• Payment is non-refundable within 24 hours of check-in.</p>
        <p>• Please carry original photo ID at check-in.</p>
        <p>• Late check-out after 11 AM may incur additional charges.</p>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
          <AlertCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex items-center gap-2 border-2 border-gray-200 text-gray-600 hover:border-primary hover:text-primary px-6 py-3 rounded-lg text-sm font-semibold transition-all disabled:opacity-50"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="btn-shimmer flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white py-3 rounded-lg text-sm font-semibold tracking-wider transition-all shadow-luxury hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Creating Booking...
            </>
          ) : (
            'Proceed to Payment →'
          )}
        </button>
      </div>
    </div>
  )
}
