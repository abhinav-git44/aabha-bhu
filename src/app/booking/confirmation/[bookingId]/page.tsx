import type { Metadata }  from 'next'
import { notFound }        from 'next/navigation'
import Link                from 'next/link'
import { format }          from 'date-fns'
import {
  CheckCircle2, Calendar, Users, MapPin,
  Download, Phone, Mail, Home,
} from 'lucide-react'
import Navbar         from '@/components/layout/Navbar'
import Footer         from '@/components/layout/Footer'
import InvoiceButton  from '@/components/booking/InvoiceButton'
import { createAdminClient } from '@/lib/supabase/server'
import { createClient }      from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Booking Confirmed — AABHA BHU Guest House',
}

export default async function ConfirmationPage({
  params,
}: {
  params: { bookingId: string }
}) {
  // Auth — only the booking owner can see this
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const admin = createAdminClient()
  const { data: booking, error } = await admin
    .from('bookings')
    .select(`
      *,
      rooms (
        room_number, floor, description, price_per_night, amenities, images,
        room_categories (name)
      ),
      payments (
        razorpay_payment_id, amount, status, payment_method, paid_at
      )
    `)
    .eq('id', params.bookingId)
    .single()

  if (error || !booking) notFound()

  // Only the owner can see this page
  if (booking.guest_id !== user?.id) notFound()

  const checkIn  = format(new Date(booking.check_in),  'd MMMM yyyy')
  const checkOut = format(new Date(booking.check_out), 'd MMMM yyyy')
  const payment  = booking.payments?.[0]

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Success header */}
      <div className={`pt-28 pb-12 px-5 text-center ${
        booking.status === 'confirmed' ? 'bg-gradient-luxury' : 'bg-gray-800'
      }`}>
        <div className="max-w-2xl mx-auto">
          <div className="w-20 h-20 rounded-full bg-white/15 border-2 border-green-400 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={40} className="text-green-400" />
          </div>
          <h1 className="heading-serif text-4xl md:text-5xl text-white font-bold mb-3">
            {booking.status === 'confirmed' ? 'Booking Confirmed!' : 'Booking Received!'}
          </h1>
          <p className="text-white/70 text-base mb-5">
            {booking.status === 'confirmed'
              ? 'Your room is reserved. A confirmation email has been sent.'
              : 'Your booking is under review. We will confirm shortly.'}
          </p>
          {/* Booking Ref */}
          <div className="inline-block bg-white/10 border border-gold/40 rounded-xl px-6 py-3">
            <p className="text-gold/80 text-xs tracking-widest uppercase mb-1">Booking Reference</p>
            <p className="font-mono text-3xl font-bold text-gold tracking-wider">
              {booking.booking_ref}
            </p>
          </div>
        </div>
      </div>

      <div className="h-1 bg-gradient-gold" />

      <main className="max-w-2xl mx-auto px-4 md:px-6 py-12 space-y-6">

        {/* Stay Details */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
          <div className="bg-cream px-5 py-3 border-b border-gray-100">
            <p className="text-xs font-bold text-primary tracking-widest uppercase">Stay Details</p>
          </div>
          <div className="p-5 grid grid-cols-2 gap-5">
            {[
              {
                icon: MapPin,
                label: 'Room',
                value: `Room ${booking.rooms?.room_number} — ${booking.rooms?.room_categories?.name ?? ''}`,
              },
              {
                icon: Calendar,
                label: 'Check-in',
                value: `${checkIn} · 12:00 PM`,
              },
              {
                icon: Calendar,
                label: 'Check-out',
                value: `${checkOut} · 11:00 AM`,
              },
              {
                icon: Users,
                label: 'Guests',
                value: `${booking.num_adults} Adult${booking.num_adults !== 1 ? 's' : ''}${booking.num_children ? ` + ${booking.num_children} Child${booking.num_children !== 1 ? 'ren' : ''}` : ''}`,
              },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon size={16} className="text-gold flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-gray-400 text-xs">{label}</p>
                  <p className="text-gray-800 text-sm font-semibold mt-0.5">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Guest Info */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
          <div className="bg-cream px-5 py-3 border-b border-gray-100">
            <p className="text-xs font-bold text-primary tracking-widest uppercase">Guest Information</p>
          </div>
          <div className="p-5 space-y-3 text-sm">
            {[
              ['Name',    booking.guest_name],
              ['Email',   booking.guest_email],
              ['Phone',   booking.guest_phone ? `+91 ${booking.guest_phone}` : '—'],
              ['Purpose', booking.purpose_of_visit ?? '—'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 border-b border-gray-50 last:border-0">
                <span className="text-gray-500">{k}</span>
                <span className="text-gray-800 font-medium">{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
          <div className="bg-cream px-5 py-3 border-b border-gray-100">
            <p className="text-xs font-bold text-primary tracking-widest uppercase">Payment Summary</p>
          </div>
          <div className="p-5 space-y-3 text-sm">
            {[
              ['Room charges', `₹${booking.subtotal.toLocaleString('en-IN')}`],
              ['GST (12%)',    `₹${booking.gst_amount.toLocaleString('en-IN')}`],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500">{k}</span>
                <span className="text-gray-800">{v}</span>
              </div>
            ))}
            <div className="flex justify-between pt-2">
              <span className="font-bold text-gray-800">Total Paid</span>
              <span className="font-serif text-xl font-bold text-primary">
                ₹{booking.total_amount.toLocaleString('en-IN')}
              </span>
            </div>
            {payment?.razorpay_payment_id && (
              <p className="text-gray-400 text-xs">
                Payment ID: <span className="font-mono">{payment.razorpay_payment_id}</span>
              </p>
            )}
          </div>
        </div>

        {/* Important notes */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm text-amber-700 space-y-2">
          <p className="font-semibold text-amber-800 flex items-center gap-2">
            📋 Important Reminders
          </p>
          <ul className="space-y-1.5 text-xs leading-relaxed list-none">
            <li>• Present this booking reference at the gate and front desk.</li>
            <li>• Carry original photo ID (as declared in your booking).</li>
            <li>• Check-in is from 12:00 PM. Early check-in subject to availability.</li>
            <li>• Free cancellation until 24 hours before check-in.</li>
          </ul>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-700 hover:border-primary hover:text-primary px-6 py-3 rounded-xl text-sm font-semibold transition-all flex-1"
          >
            <Home size={16} /> Back to Home
          </Link>
          {booking.status === 'confirmed' && (
            <InvoiceButton
              bookingId={params.bookingId}
              bookingRef={booking.booking_ref}
              variant="outline"
              className="flex-1 justify-center py-3"
            />
          )}
          <Link
            href="/dashboard"
            className="btn-shimmer flex items-center justify-center gap-2 bg-primary text-white hover:bg-primary-dark px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-luxury flex-1"
          >
            View My Bookings →
          </Link>
        </div>

        {/* Contact footer */}
        <div className="text-center pt-2 space-y-2">
          <p className="text-gray-500 text-sm">Questions? We&apos;re here to help.</p>
          <div className="flex justify-center gap-6 text-sm">
            <a href="tel:+919876543210" className="flex items-center gap-1.5 text-primary hover:text-gold transition-colors">
              <Phone size={13} /> +91 98765 43210
            </a>
            <a href="mailto:guesthouse@bhu.ac.in" className="flex items-center gap-1.5 text-primary hover:text-gold transition-colors">
              <Mail size={13} /> guesthouse@bhu.ac.in
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
