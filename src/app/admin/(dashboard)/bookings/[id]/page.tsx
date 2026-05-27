'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Calendar, Users, BedDouble, CreditCard,
  User, Phone, Mail, FileText, MessageSquare, Check,
  X, LogIn, LogOut, AlertCircle, Clock,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import InvoiceButton from '@/components/booking/InvoiceButton'

const STATUS_STYLE: Record<string, string> = {
  pending:     'bg-amber-100 text-amber-700 border-amber-200',
  confirmed:   'bg-blue-100 text-blue-700 border-blue-200',
  checked_in:  'bg-green-100 text-green-700 border-green-200',
  checked_out: 'bg-gray-100 text-gray-600 border-gray-200',
  cancelled:   'bg-red-100 text-red-700 border-red-200',
}

export default function BookingDetailPage() {
  const { id }      = useParams<{ id: string }>()
  const router      = useRouter()
  const [booking,   setBooking]   = useState<any>(null)
  const [loading,   setLoading]   = useState(true)
  const [actioning, setActioning] = useState(false)
  const [notes,     setNotes]     = useState('')
  const [saving,    setSaving]    = useState(false)

  useEffect(() => {
    fetch(`/api/bookings/${id}`)
      .then(r => r.json())
      .then(d => { setBooking(d); setNotes(d.admin_notes ?? '') })
      .finally(() => setLoading(false))
  }, [id])

  async function updateStatus(status: string) {
    setActioning(true)
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'admin_update', status }),
    })
    const res = await fetch(`/api/bookings/${id}`)
    setBooking(await res.json())
    setActioning(false)
  }

  async function saveNotes() {
    setSaving(true)
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'admin_update', admin_notes: notes }),
    })
    setSaving(false)
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  )

  if (!booking) return (
    <div className="text-center py-20 text-gray-400">Booking not found</div>
  )

  const b = booking
  const { rooms: room, profiles: guest, payments } = b

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/admin/bookings" className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
          <ArrowLeft size={15} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-800 font-mono">{b.booking_ref}</h1>
          <p className="text-sm text-gray-400">
            Created {new Date(b.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>
        <div className="ml-auto">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${STATUS_STYLE[b.status]}`}>
            {b.status === 'checked_in' && <Clock size={11} />}
            {b.status.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Stay Details + Guest Info */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stay Details */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Stay Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <BedDouble size={14} className="text-primary" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Room</p>
                  <p className="font-semibold text-gray-800">{room?.room_number} — {room?.name}</p>
                  <p className="text-xs text-gray-400">{room?.room_categories?.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                  <Calendar size={14} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Dates</p>
                  <p className="font-semibold text-gray-800">{formatDate(b.check_in)} → {formatDate(b.check_out)}</p>
                  <p className="text-xs text-gray-400">{b.total_nights} night{b.total_nights > 1 ? 's' : ''}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <Users size={14} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Guests</p>
                  <p className="font-semibold text-gray-800">{b.num_adults} Adults, {b.num_children} Children</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <CreditCard size={14} className="text-green-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Payment</p>
                  <p className="font-semibold text-gray-800">{formatCurrency(b.total_amount)}</p>
                  <span className={`text-xs ${b.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                    {b.payment_status}
                  </span>
                </div>
              </div>
            </div>

            {b.special_requests && (
              <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <MessageSquare size={12} className="text-amber-600" />
                  <p className="text-xs font-semibold text-amber-700">Special Requests</p>
                </div>
                <p className="text-xs text-amber-700">{b.special_requests}</p>
              </div>
            )}
          </div>

          {/* Guest Info */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Guest Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { icon: User,     label: 'Full Name',  value: guest?.full_name },
                { icon: Mail,     label: 'Email',      value: guest?.email },
                { icon: Phone,    label: 'Phone',      value: guest?.phone ? `+91 ${guest.phone}` : '—' },
                { icon: FileText, label: 'ID Type',    value: b.id_type ?? '—' },
                { icon: FileText, label: 'ID Number',  value: b.id_number ?? '—' },
                { icon: FileText, label: 'Purpose',    value: b.purpose ?? '—' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon size={13} className="text-gray-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="text-sm font-medium text-gray-700">{value || '—'}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Admin Notes */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Admin Notes</h2>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              placeholder="Internal notes (not visible to guest)…"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary resize-none"
            />
            <button
              onClick={saveNotes}
              disabled={saving}
              className="mt-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save Notes'}
            </button>
          </div>
        </div>

        {/* Right: Actions + Payment History */}
        <div className="space-y-4">
          {/* Actions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Actions</h2>
            <div className="space-y-2">
              {b.status === 'pending' && (
                <>
                  <button
                    onClick={() => updateStatus('confirmed')}
                    disabled={actioning}
                    className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60">
                    <Check size={14} /> Approve Booking
                  </button>
                  <button
                    onClick={() => updateStatus('cancelled')}
                    disabled={actioning}
                    className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 py-2.5 rounded-lg text-sm font-semibold transition-colors border border-red-200 disabled:opacity-60">
                    <X size={14} /> Reject Booking
                  </button>
                </>
              )}
              {b.status === 'confirmed' && (
                <button
                  onClick={() => updateStatus('checked_in')}
                  disabled={actioning}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60">
                  <LogIn size={14} /> Check In Guest
                </button>
              )}
              {b.status === 'checked_in' && (
                <button
                  onClick={() => updateStatus('checked_out')}
                  disabled={actioning}
                  className="w-full flex items-center justify-center gap-2 bg-gray-700 hover:bg-gray-800 text-white py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-60">
                  <LogOut size={14} /> Check Out Guest
                </button>
              )}
              {(b.status === 'confirmed' || b.status === 'checked_in') && (
                <button
                  onClick={() => updateStatus('cancelled')}
                  disabled={actioning}
                  className="w-full flex items-center justify-center gap-2 text-red-600 hover:bg-red-50 py-2 rounded-lg text-xs font-medium transition-colors border border-gray-200">
                  <X size={12} /> Cancel Booking
                </button>
              )}
              {['checked_out', 'cancelled'].includes(b.status) && (
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <AlertCircle size={13} className="text-gray-400" />
                  <p className="text-xs text-gray-500">No actions available for this booking.</p>
                </div>
              )}

              {['confirmed', 'checked_in', 'checked_out'].includes(b.status) && (
                <div className="pt-2 border-t border-gray-100">
                  <InvoiceButton bookingId={b.id} bookingRef={b.booking_ref} variant="outline" className="w-full justify-center" />
                </div>
              )}
            </div>
          </div>

          {/* Payment History */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Payment History</h2>
            {payments && payments.length > 0 ? (
              <div className="space-y-3">
                {payments.map((p: any) => (
                  <div key={p.id} className="border border-gray-100 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-gray-700">{formatCurrency(p.amount)}</span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                        p.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                      }`}>{p.status}</span>
                    </div>
                    {p.razorpay_payment_id && (
                      <p className="text-xs text-gray-400 font-mono">{p.razorpay_payment_id}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(p.created_at).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">No payment records yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
