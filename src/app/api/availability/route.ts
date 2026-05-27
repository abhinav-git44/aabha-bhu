import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { availabilitySchema } from '@/lib/validations'

/**
 * POST /api/availability
 * Body: { room_id, check_in, check_out }
 *
 * Returns:
 *   { available: true }   — room is free for those dates
 *   { available: false, reason: string }  — room is taken or blocked
 *
 * Security: public endpoint (no auth needed), reads only — no side effects.
 * Double-booking prevention: uses the DB-level `is_room_available()` function.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()

    // ── Validate input ────────────────────────────────────────
    const parsed = availabilitySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { available: false, error: parsed.error.errors[0].message },
        { status: 422 }
      )
    }

    const { room_id, check_in, check_out } = parsed.data
    const supabase = createAdminClient()

    // ── 1. Verify room exists and is active ───────────────────
    const { data: room, error: roomErr } = await supabase
      .from('rooms')
      .select('id, status, room_number, price_per_night, max_adults, max_children')
      .eq('id', room_id)
      .single()

    if (roomErr || !room) {
      return NextResponse.json({ available: false, error: 'Room not found' }, { status: 404 })
    }

    if (room.status !== 'available') {
      return NextResponse.json({
        available: false,
        reason: `Room ${room.room_number} is currently ${room.status}`,
      })
    }

    // ── 2. Call DB function for atomic availability check ─────
    //     (prevents race condition between check and insert)
    const { data: avail, error: availErr } = await supabase
      .rpc('is_room_available', {
        p_room_id:   room_id,
        p_check_in:  check_in,
        p_check_out: check_out,
      })

    if (availErr) {
      console.error('[POST /api/availability] rpc error:', availErr)
      return NextResponse.json({ available: false, error: 'Could not check availability' }, { status: 500 })
    }

    if (!avail) {
      return NextResponse.json({
        available: false,
        reason: 'This room is already booked for the selected dates. Please choose different dates.',
      })
    }

    // ── 3. Return available + price preview ───────────────────
    const nights   = Math.ceil(
      (new Date(check_out).getTime() - new Date(check_in).getTime()) / 86_400_000
    )
    const subtotal  = room.price_per_night * nights
    const gstAmount = Math.round(subtotal * 0.12)
    const total     = subtotal + gstAmount

    return NextResponse.json({
      available: true,
      room: {
        id:              room.id,
        room_number:     room.room_number,
        price_per_night: room.price_per_night,
        max_adults:      room.max_adults,
        max_children:    room.max_children,
      },
      pricing: {
        nights,
        price_per_night: room.price_per_night,
        subtotal,
        gst_rate:   0.12,
        gst_amount: gstAmount,
        total,
      },
    })
  } catch (err) {
    console.error('[POST /api/availability] unexpected:', err)
    return NextResponse.json({ available: false, error: 'Internal server error' }, { status: 500 })
  }
}
