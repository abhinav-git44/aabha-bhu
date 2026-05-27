import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { createBookingSchema } from '@/lib/validations'
import { sendBookingPending } from '@/lib/email'

/**
 * POST /api/bookings — Create a new booking
 *
 * Auth: required (user must be logged in)
 * Flow:
 *   1. Validate request body
 *   2. Verify user auth
 *   3. Atomically check availability (re-check, not trusting client)
 *   4. Compute pricing server-side (never trust client amounts)
 *   5. Insert booking with status='pending'
 *   6. Send pending email
 *   7. Return booking ID for payment step
 */
export async function POST(request: Request) {
  try {
    // ── 1. Parse & validate body ──────────────────────────────
    const body   = await request.json()
    const parsed = createBookingSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { data: null, error: parsed.error.errors[0].message },
        { status: 422 }
      )
    }
    const input = parsed.data

    // ── 2. Verify auth ────────────────────────────────────────
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ data: null, error: 'Authentication required' }, { status: 401 })
    }

    const admin = createAdminClient()

    // ── 3. Fetch room to get server-side pricing ──────────────
    const { data: room, error: roomErr } = await admin
      .from('rooms')
      .select('id, status, price_per_night, max_adults, max_children, room_number')
      .eq('id', input.room_id)
      .single()

    if (roomErr || !room) {
      return NextResponse.json({ data: null, error: 'Room not found' }, { status: 404 })
    }
    if (room.status !== 'available') {
      return NextResponse.json({ data: null, error: 'This room is not available for booking' }, { status: 409 })
    }

    // Validate guest count against room capacity
    if (input.num_adults > room.max_adults) {
      return NextResponse.json(
        { data: null, error: `This room holds a maximum of ${room.max_adults} adults` },
        { status: 422 }
      )
    }

    // ── 4. Re-check availability atomically ───────────────────
    const { data: available, error: availErr } = await admin.rpc('is_room_available', {
      p_room_id:   input.room_id,
      p_check_in:  input.check_in,
      p_check_out: input.check_out,
    })

    if (availErr) {
      console.error('[POST /api/bookings] availability rpc:', availErr)
      return NextResponse.json({ data: null, error: 'Could not verify availability' }, { status: 500 })
    }
    if (!available) {
      return NextResponse.json(
        { data: null, error: 'This room was just booked by someone else. Please choose different dates.' },
        { status: 409 }
      )
    }

    // ── 5. Compute pricing server-side ────────────────────────
    const checkInDate  = new Date(input.check_in)
    const checkOutDate = new Date(input.check_out)
    const nights       = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / 86_400_000)
    const pricePerNight = room.price_per_night
    const subtotal     = pricePerNight * nights
    const gstRate      = 0.12
    const gstAmount    = Math.round(subtotal * gstRate)
    const totalAmount  = subtotal + gstAmount

    // ── 6. Insert booking ─────────────────────────────────────
    const { data: booking, error: insertErr } = await admin
      .from('bookings')
      .insert({
        guest_id:         user.id,
        room_id:          input.room_id,
        check_in:         input.check_in,
        check_out:        input.check_out,
        num_adults:       input.num_adults,
        num_children:     input.num_children,
        price_per_night:  pricePerNight,
        subtotal,
        gst_rate:         gstRate,
        gst_amount:       gstAmount,
        total_amount:     totalAmount,
        guest_name:       input.guest_name,
        guest_email:      input.guest_email,
        guest_phone:      input.guest_phone ?? null,
        id_type:          input.id_type ?? null,
        id_number:        input.id_number ?? null,
        purpose_of_visit: input.purpose_of_visit ?? null,
        special_requests: input.special_requests ?? null,
        status:           'pending',
        payment_status:   'unpaid',
      })
      .select()
      .single()

    if (insertErr || !booking) {
      console.error('[POST /api/bookings] insert error:', insertErr)
      return NextResponse.json({ data: null, error: 'Failed to create booking' }, { status: 500 })
    }

    // ── 7. Send pending email (non-blocking) ──────────────────
    sendBookingPending(booking).catch((e) =>
      console.error('[email] sendBookingPending failed:', e)
    )

    return NextResponse.json(
      {
        data: {
          booking_id:  booking.id,
          booking_ref: booking.booking_ref,
          total_amount: booking.total_amount,
        },
        error: null,
      },
      { status: 201 }
    )
  } catch (err) {
    console.error('[POST /api/bookings] unexpected:', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}

/** GET /api/bookings — List current user's bookings */
export async function GET(request: Request) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ data: null, error: 'Authentication required' }, { status: 401 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('bookings')
      .select(`*, rooms (room_number, images, price_per_night, room_categories(name))`)
      .eq('guest_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ data: null, error: 'Failed to fetch bookings' }, { status: 500 })
    }

    return NextResponse.json({ data, error: null })
  } catch (err) {
    console.error('[GET /api/bookings]', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}
