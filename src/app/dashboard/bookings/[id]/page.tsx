import { notFound }      from 'next/navigation'
import Link              from 'next/link'
import { format }        from 'date-fns'
import {
  ArrowLeft, BedDouble, Calendar, Users,
  CreditCard, FileText, MapPin, Tag,
} from 'lucide-react'
import InvoiceButton      from '@/components/booking/InvoiceButton'
import CancelBookingButton from './CancelBookingButton'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import type { BookingStatus } from '@/types'

const STATUS_MAP: Record<BookingStatus, { label: string; cls: string; step: number }> = {
  pending:     { label: 'Pending Review', cls: 'bg-amber-100 text-amber-700', step: 1 },
  confirmed:   { label: 'Confirmed',      cls: 'bg-green-100 text-green-700', step: 2 },
  checked_in:  { label: 'Checked In',     cls: 'bg-blue-100 text-blue-700',   step: 3 },
  checked_out: { label: 'Completed',      cls: 'bg-gray-100 text-gray-600',   step: 4 },
  cancelled:   { label: 'Cancelled',      cls: 'bg-red-100 text-red-600',     step: 0 },
  rejected:    { label: 'Rejected',       cls: 'bg-red-100 text-red-600',     step: 0 },
  no_show:     { label: 'No-show',        cls: 'bg-gray-100 text-gray-500',   step: 0 },
}

const TIMELINE = ['Booking Received', 'Confirmed', 'Checked In', 'Stay Complete']

export default async function BookingDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const admin = createAdminClient()
  const { data: booking, error } = await admin
    .from('bookings')
    .select(`
      *,
      rooms (
        room_number, name, floor, description, amenities, images, bed_type, view_type,
        room_categories (name, description)
      ),
      payments (
        id, razorpay_payment_id, razorpay_order_id,
        amount, currency, status, payment_method, paid_at
      )
    `)
    .eq('id', params.id)
    .single()

  if (error || !booking || booking.guest_id !== user.id) notFound()

  const status    = booking.status as BookingStatus
  const statusMeta = STATUS_MAP[status] ?? { label: status, cls: 'bg-gray-100 text-gray-600', step: 0 }
  const payment   = booking.payments?.[0]
  const checkIn   = format(new Date(booking.check_in),  'd MMMM yyyy')
  const checkOut  = format(new Date(booking.check_out), 'd MMMM yyyy')
  const nights    = Math.round(
    (new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) / 86400000
  )

  const canCancel  = ['pending', 'confirmed'].includes(status)
  const canInvoice = ['confirmed', 'checked_in', 'checked_out'].includes(status)
  const isTerminal = ['cancelled', 'rejected', 'no_show'].includes(status)

  return (
    <div className="space-y-6 max-w-2xl">

      {/* Back */}
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors"
      >
        <ArrowLeft size={14} /> Back to My Bookings
      </Link>

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="bg-gradient-luxury px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-gold/80 text-xs tracking-widest uppercase mb-1.5">Booking Reference</p>
              <p className="font-mono text-2xl font-bold text-gold tracking-wider">{booking.booking_ref}</p>
            </div>
            <span className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${statusMeta.cls}`}>
              {statusMeta.label}
            </span>
          </div>
        </div>

        {/* Timeline — only for non-terminal statuses */}
        {!isTerminal && (
          <div className="px-6 py-5 border-b border-gray-100">
            <div className="flex items-center gap-0">
              {TIMELINE.map((step, i) => {
                const done    = i < statusMeta.step
                const current = i === statusMeta.step - 1
                const isLast  = i === TIMELINE.length - 1
                return (
                  <div key={step} className="flex items-center flex-1 last:flex-none">
                    <div className="flex flex-col items-center gap-1">
                      <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-colors ${
                        done || current
                          ? 'bg-primary border-primary text-white'
                          : 'bg-white border-gray-200 text-gray-300'
                      }`}>
                        {done ? '✓' : i + 1}
                      </div>
                      <p className={`text-[10px] text-center leading-tight w-16 ${
                        done || current ? 'text-primary font-semibold' : 'text-gray-400'
                      }`}>
                        {step}
                      </p>
                    </div>
                    {!isLast && (
                      <div className={`flex-1 h-0.5 mb-4 mx-1 ${done ? 'bg-primary' : 'bg-gray-200'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Stay details */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="bg-cream px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <BedDouble size={14} className="text-primary" />
          <p className="text-xs font-bold text-primary tracking-widest uppercase">Stay Details</p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
          {[
            { icon: MapPin,    label: 'Room',      value: `Room ${booking.rooms?.room_number} · ${booking.rooms?.name ?? ''}` },
            { icon: Tag,       label: 'Category',  value: booking.rooms?.room_categories?.name ?? '—' },
            { icon: Calendar,  label: 'Check-in',  value: `${checkIn} · 12:00 PM` },
            { icon: Calendar,  label: 'Check-out', value: `${checkOut} · 11:00 AM` },
            { icon: Users,     label: 'Guests',    value: `${booking.num_adults} Adult${booking.num_adults !== 1 ? 's' : ''}${booking.num_children ? ` + ${booking.num_children} Child${booking.num_children !== 1 ? 'ren' : ''}` : ''}` },
            { icon: BedDouble, label: 'Nights',    value: `${nights} night${nights !== 1 ? 's' : ''}` },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <Icon size={15} className="text-gold mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-sm font-semibold text-gray-800 mt-0.5">{value}</p>
              </div>
            </div>
          ))}
        </div>
        {booking.rooms?.amenities?.length > 0 && (
          <div className="px-5 pb-5">
            <p className="text-xs text-gray-400 mb-2">Amenities</p>
            <div className="flex flex-wrap gap-1.5">
              {booking.rooms.amenities.map((a: string) => (
                <span key={a} className="text-xs bg-cream text-gray-600 px-2.5 py-1 rounded-full border border-gray-200">
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Guest info */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="bg-cream px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <Users size={14} className="text-primary" />
          <p className="text-xs font-bold text-primary tracking-widest uppercase">Guest Information</p>
        </div>
        <div className="p-5 space-y-0">
          {[
            ['Name',     booking.guest_name],
            ['Email',    booking.guest_email],
            ['Phone',    booking.guest_phone ? `+91 ${booking.guest_phone}` : '—'],
            ['ID Type',  booking.id_type?.replace('_', ' ') ?? '—'],
            ['ID No.',   booking.id_number ?? '—'],
            ['Purpose',  booking.purpose_of_visit ?? '—'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2.5 border-b border-gray-50 last:border-0 text-sm">
              <span className="text-gray-500">{k}</span>
              <span className="text-gray-800 font-medium text-right max-w-[60%]">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Payment summary */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="bg-cream px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <CreditCard size={14} className="text-primary" />
          <p className="text-xs font-bold text-primary tracking-widest uppercase">Payment</p>
        </div>
        <div className="p-5 space-y-0">
          {[
            ['Room charges',      `₹${booking.subtotal.toLocaleString('en-IN')}`],
            ['CGST 6%',          `₹${(booking.gst_amount / 2).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`],
            ['SGST 6%',          `₹${(booking.gst_amount / 2).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-2.5 border-b border-gray-50 text-sm">
              <span className="text-gray-500">{k}</span>
              <span className="text-gray-800">{v}</span>
            </div>
          ))}
          <div className="flex justify-between py-3">
            <span className="font-bold text-gray-800">Total</span>
            <span className="text-xl font-bold text-primary font-serif">
              ₹{booking.total_amount.toLocaleString('en-IN')}
            </span>
          </div>
          {payment && (
            <div className="pt-2 space-y-1 text-xs text-gray-400 border-t border-gray-100">
              <p>Status: <span className="font-semibold text-gray-600 capitalize">{payment.status}</span></p>
              {payment.payment_method && (
                <p>Method: <span className="font-semibold text-gray-600 capitalize">{payment.payment_method}</span></p>
              )}
              {payment.razorpay_payment_id && (
                <p>Payment ID: <span className="font-mono text-gray-600">{payment.razorpay_payment_id}</span></p>
              )}
              {payment.paid_at && (
                <p>Paid on: <span className="text-gray-600">{format(new Date(payment.paid_at), 'd MMM yyyy, h:mm a')}</span></p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          href="/dashboard"
          className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-600 hover:border-primary hover:text-primary px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex-1"
        >
          <ArrowLeft size={14} /> Back
        </Link>
        {canInvoice && (
          <InvoiceButton
            bookingId={booking.id}
            bookingRef={booking.booking_ref}
            variant="outline"
            className="flex-1 justify-center py-2.5"
          />
        )}
        {canCancel && (
          <CancelBookingButton bookingId={booking.id} />
        )}
      </div>

      {/* Admin note */}
      {booking.admin_notes && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-800">
          <p className="font-semibold mb-1 flex items-center gap-2">
            <FileText size={14} /> Note from Admin
          </p>
          <p>{booking.admin_notes}</p>
        </div>
      )}
    </div>
  )
}
