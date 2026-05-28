import Link              from 'next/link'
import { format }        from 'date-fns'
import {
  CalendarDays, BedDouble, Clock,
  ChevronRight, Plus, IndianRupee,
} from 'lucide-react'
import InvoiceButton    from '@/components/booking/InvoiceButton'
import { createClient } from '@/lib/supabase/server'
import type { BookingStatus } from '@/types'

// ── Status helpers ────────────────────────────────────────────────

const STATUS_MAP: Record<BookingStatus, { label: string; cls: string }> = {
  pending:     { label: 'Pending',     cls: 'bg-amber-100 text-amber-700 border border-amber-200' },
  confirmed:   { label: 'Confirmed',   cls: 'bg-green-100 text-green-700 border border-green-200' },
  checked_in:  { label: 'Checked In',  cls: 'bg-blue-100 text-blue-700 border border-blue-200'   },
  checked_out: { label: 'Completed',   cls: 'bg-gray-100 text-gray-600 border border-gray-200'   },
  cancelled:   { label: 'Cancelled',   cls: 'bg-red-100 text-red-600 border border-red-200'      },
  rejected:    { label: 'Rejected',    cls: 'bg-red-100 text-red-600 border border-red-200'      },
  no_show:     { label: 'No-show',     cls: 'bg-gray-100 text-gray-500 border border-gray-200'   },
}

function StatusBadge({ status }: { status: BookingStatus }) {
  const { label, cls } = STATUS_MAP[status] ?? { label: status, cls: 'bg-gray-100 text-gray-600' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {label}
    </span>
  )
}

// ── Page ──────────────────────────────────────────────────────────

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: bookings = [] } = await supabase
    .from('bookings')
    .select(`
      id, booking_ref, check_in, check_out,
      num_adults, num_children,
      total_amount, status, payment_status,
      rooms (
        room_number, name,
        room_categories (name)
      )
    `)
    .eq('guest_id', user!.id)
    .order('created_at', { ascending: false })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const upcoming = bookings?.filter(
    (b) => ['pending', 'confirmed'].includes(b.status) && new Date(b.check_in) >= today
  ) ?? []
  const active    = bookings?.filter((b) => b.status === 'checked_in') ?? []
  const past      = bookings?.filter((b) => ['checked_out', 'cancelled', 'rejected', 'no_show'].includes(b.status)) ?? []
  const totalSpent = bookings
    ?.filter((b) => b.payment_status === 'paid')
    .reduce((sum, b) => sum + (b.total_amount ?? 0), 0) ?? 0

  const stats = [
    { label: 'Total Bookings',  value: bookings?.length ?? 0,    icon: CalendarDays,  color: 'text-primary' },
    { label: 'Active Stay',     value: active.length,            icon: BedDouble,     color: 'text-blue-600' },
    { label: 'Upcoming',        value: upcoming.length,          icon: Clock,         color: 'text-amber-600' },
    { label: 'Total Spent',     value: `₹${totalSpent.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-green-600' },
  ]

  // Group bookings for display
  const sections = [
    { title: 'Currently Staying',  list: active,   emptyMsg: null },
    { title: 'Upcoming Bookings',  list: upcoming, emptyMsg: null },
    { title: 'Past & Cancelled',   list: past,     emptyMsg: null },
  ].filter((s) => s.list.length > 0)

  return (
    <div className="space-y-8">

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-2xl p-5 shadow-card border border-gray-100 flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">{label}</p>
              <p className="text-xl font-bold text-gray-800">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      {(!bookings || bookings.length === 0) && (
        <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarDays size={28} className="text-gold" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No bookings yet</h3>
          <p className="text-gray-500 text-sm mb-6">
            Your booking history will appear here after you make a reservation.
          </p>
          <Link
            href="/booking"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors shadow-luxury"
          >
            <Plus size={15} /> Book a Room
          </Link>
        </div>
      )}

      {/* Booking sections */}
      {sections.map(({ title, list }) => (
        <div key={title}>
          <h2 className="text-sm font-bold text-gray-400 tracking-widest uppercase mb-3">{title}</h2>
          <div className="space-y-3">
            {list.map((booking) => {
              const checkIn  = format(new Date(booking.check_in),  'd MMM yyyy')
              const checkOut = format(new Date(booking.check_out), 'd MMM yyyy')
              const nights   = Math.round(
                (new Date(booking.check_out).getTime() - new Date(booking.check_in).getTime()) / 86400000
              )
              const canInvoice = ['confirmed', 'checked_in', 'checked_out'].includes(booking.status)

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">

                    {/* Room icon */}
                    <div className="w-11 h-11 rounded-xl bg-cream flex items-center justify-center flex-shrink-0">
                      <BedDouble size={20} className="text-primary" />
                    </div>

                    {/* Main info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="font-bold text-gray-800 text-sm">
                          Room {booking.rooms?.[0]?.room_number} — {booking.rooms?.[0]?.room_categories?.[0]?.name}
                        </span>
                        <StatusBadge status={booking.status as BookingStatus} />
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <CalendarDays size={11} />
                          {checkIn} → {checkOut}
                        </span>
                        <span>{nights} night{nights !== 1 ? 's' : ''}</span>
                        <span>
                          {booking.num_adults} adult{booking.num_adults !== 1 ? 's' : ''}
                          {booking.num_children ? ` · ${booking.num_children} child${booking.num_children !== 1 ? 'ren' : ''}` : ''}
                        </span>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className="text-right flex-shrink-0 hidden sm:block">
                      <p className="text-lg font-bold text-primary font-serif">
                        ₹{booking.total_amount.toLocaleString('en-IN')}
                      </p>
                      <p className="text-xs text-gray-400">
                        {booking.payment_status === 'paid' ? 'Paid' : booking.payment_status}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {canInvoice && (
                        <InvoiceButton
                          bookingId={booking.id}
                          bookingRef={booking.booking_ref}
                          variant="ghost"
                          className="text-xs px-3 py-1.5 h-auto"
                        />
                      )}
                      <Link
                        href={`/dashboard/bookings/${booking.id}`}
                        className="flex items-center gap-1 text-xs font-semibold text-primary border border-primary/20 hover:bg-primary hover:text-white px-3 py-1.5 rounded-lg transition-all"
                      >
                        Details <ChevronRight size={12} />
                      </Link>
                    </div>
                  </div>

                  {/* Booking ref bar */}
                  <div className="px-5 py-2.5 bg-cream border-t border-gray-100 flex items-center justify-between">
                    <span className="text-xs text-gray-400">
                      Ref: <span className="font-mono font-semibold text-gray-600">{booking.booking_ref}</span>
                    </span>
                    <span className="text-xs font-bold text-primary sm:hidden">
                      ₹{booking.total_amount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Book again CTA */}
      {bookings && bookings.length > 0 && (
        <div className="bg-gradient-luxury rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-gold text-xs tracking-widest uppercase mb-1">Plan Your Next Visit</p>
            <p className="text-white font-semibold">Experience BHU campus hospitality again</p>
          </div>
          <Link
            href="/booking"
            className="flex-shrink-0 bg-gold hover:bg-gold-dark text-white px-6 py-2.5 rounded-xl text-sm font-bold tracking-wide transition-colors shadow-gold"
          >
            Book a Room
          </Link>
        </div>
      )}
    </div>
  )
}
