import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { getRazorpay, toRazorpayAmount } from '@/lib/razorpay'
import { createOrderSchema } from '@/lib/validations'

/**
 * POST /api/payment/create-order
 * Body: { booking_id }
 *
 * Creates a Razorpay order for the given (pending, unpaid) booking.
 * Returns: { order_id, amount, currency, key_id }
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
    const parsed = createOrderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ data: null, error: 'Invalid booking ID' }, { status: 422 })
    }
    const { booking_id } = parsed.data
    const admin = createAdminClient()

    // ── Fetch booking ─────────────────────────────────────────
    const { data: booking, error: fetchErr } = await admin
      .from('bookings')
      .select('id, guest_id, total_amount, status, payment_status, booking_ref, guest_email, guest_name, guest_phone')
      .eq('id', booking_id)
      .single()

    if (fetchErr || !booking) {
      return NextResponse.json({ data: null, error: 'Booking not found' }, { status: 404 })
    }

    // Ownership check
    if (booking.guest_id !== user.id) {
      return NextResponse.json({ data: null, error: 'Forbidden' }, { status: 403 })
    }

    // Only pending/unpaid bookings need payment
    if (booking.status !== 'pending' || booking.payment_status !== 'unpaid') {
      return NextResponse.json(
        { data: null, error: 'This booking is not awaiting payment' },
        { status: 409 }
      )
    }

    // ── Check for existing unpaid order ───────────────────────
    const { data: existingPayment } = await admin
      .from('payments')
      .select('razorpay_order_id, amount, status')
      .eq('booking_id', booking_id)
      .eq('status', 'created')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    // Reuse existing order if it was just created
    if (existingPayment?.razorpay_order_id) {
      return NextResponse.json({
        data: {
          order_id:    existingPayment.razorpay_order_id,
          amount:      toRazorpayAmount(booking.total_amount),
          currency:    'INR',
          key_id:      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          booking_ref: booking.booking_ref,
          prefill: {
            name:    booking.guest_name,
            email:   booking.guest_email,
            contact: booking.guest_phone ?? '',
          },
        },
        error: null,
      })
    }

    // ── Create Razorpay order ─────────────────────────────────
    const razorpay = getRazorpay()
    const order = await razorpay.orders.create({
      amount:   toRazorpayAmount(booking.total_amount),
      currency: 'INR',
      receipt:  booking.booking_ref,
      notes: {
        booking_id:  booking_id,
        booking_ref: booking.booking_ref,
        guest_email: booking.guest_email,
      },
    })

    // ── Store payment record ──────────────────────────────────
    const { error: payErr } = await admin.from('payments').insert({
      booking_id:         booking_id,
      razorpay_order_id:  order.id,
      amount:             booking.total_amount,
      currency:           'INR',
      status:             'created',
    })

    if (payErr) {
      console.error('[POST /api/payment/create-order] payment insert:', payErr)
    }

    return NextResponse.json({
      data: {
        order_id:    order.id,
        amount:      order.amount,   // already in paisa
        currency:    order.currency,
        key_id:      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        booking_ref: booking.booking_ref,
        prefill: {
          name:    booking.guest_name,
          email:   booking.guest_email,
          contact: booking.guest_phone ?? '',
        },
      },
      error: null,
    })
  } catch (err) {
    console.error('[POST /api/payment/create-order]', err)
    return NextResponse.json({ data: null, error: 'Failed to create payment order' }, { status: 500 })
  }
}
