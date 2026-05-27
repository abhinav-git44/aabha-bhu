import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { verifyRazorpaySignature } from '@/lib/razorpay'
import { verifyPaymentSchema } from '@/lib/validations'
import { sendBookingConfirmation } from '@/lib/email'

/**
 * POST /api/payment/verify
 * Body: { booking_id, razorpay_order_id, razorpay_payment_id, razorpay_signature }
 *
 * Security:
 *   - HMAC-SHA256 signature verification (Razorpay standard)
 *   - Auth required — only the booking owner can verify
 *   - Idempotent — safe to call multiple times (won't double-confirm)
 */
export async function POST(request: Request) {
  try {
    // ── Auth ──────────────────────────────────────────────────
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ data: null, error: 'Authentication required' }, { status: 401 })
    }

    // ── Validate body ─────────────────────────────────────────
    const body   = await request.json()
    const parsed = verifyPaymentSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { data: null, error: parsed.error.errors[0].message },
        { status: 422 }
      )
    }
    const { booking_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data
    const admin = createAdminClient()

    // ── Fetch booking ─────────────────────────────────────────
    const { data: booking, error: bookingErr } = await admin
      .from('bookings')
      .select('*, rooms(room_number, price_per_night)')
      .eq('id', booking_id)
      .single()

    if (bookingErr || !booking) {
      return NextResponse.json({ data: null, error: 'Booking not found' }, { status: 404 })
    }

    // Ownership
    if (booking.guest_id !== user.id) {
      return NextResponse.json({ data: null, error: 'Forbidden' }, { status: 403 })
    }

    // Idempotency — already confirmed
    if (booking.status === 'confirmed' && booking.payment_status === 'paid') {
      return NextResponse.json({
        data: { booking_id, booking_ref: booking.booking_ref, already_confirmed: true },
        error: null,
      })
    }

    // ── Verify Razorpay signature ─────────────────────────────
    const isValid = verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    )

    if (!isValid) {
      console.warn('[POST /api/payment/verify] invalid signature for booking:', booking_id)
      return NextResponse.json(
        { data: null, error: 'Payment verification failed — invalid signature' },
        { status: 400 }
      )
    }

    // ── Update payment record ─────────────────────────────────
    const now = new Date().toISOString()
    const { error: payUpdateErr } = await admin
      .from('payments')
      .update({
        razorpay_payment_id: razorpay_payment_id,
        razorpay_signature:  razorpay_signature,
        status:              'paid',
        paid_at:             now,
      })
      .eq('razorpay_order_id', razorpay_order_id)

    if (payUpdateErr) {
      console.error('[POST /api/payment/verify] payment update:', payUpdateErr)
    }

    // ── Confirm booking ───────────────────────────────────────
    const { data: confirmedBooking, error: confirmErr } = await admin
      .from('bookings')
      .update({ status: 'confirmed', payment_status: 'paid' })
      .eq('id', booking_id)
      .select('*, rooms(room_number, price_per_night)')
      .single()

    if (confirmErr || !confirmedBooking) {
      console.error('[POST /api/payment/verify] booking confirm:', confirmErr)
      return NextResponse.json({ data: null, error: 'Failed to confirm booking' }, { status: 500 })
    }

    // ── Send confirmation email (non-blocking) ────────────────
    sendBookingConfirmation(confirmedBooking).catch((e) =>
      console.error('[email] sendBookingConfirmation failed:', e)
    )

    return NextResponse.json({
      data: {
        booking_id:          confirmedBooking.id,
        booking_ref:         confirmedBooking.booking_ref,
        razorpay_payment_id: razorpay_payment_id,
      },
      error: null,
    })
  } catch (err) {
    console.error('[POST /api/payment/verify] unexpected:', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}
