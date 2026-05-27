import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { sendBookingCancellation } from '@/lib/email'

/** GET /api/bookings/:id — Get a single booking (auth required, own booking only) */
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ data: null, error: 'Authentication required' }, { status: 401 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('bookings')
      .select(`
        *,
        rooms (
          id, room_number, floor, description, price_per_night,
          amenities, images,
          room_categories (name, description)
        ),
        payments (
          id, razorpay_payment_id, amount, currency, status, payment_method, paid_at
        )
      `)
      .eq('id', params.id)
      .single()

    if (error || !data) {
      return NextResponse.json({ data: null, error: 'Booking not found' }, { status: 404 })
    }

    // Users can only see their own bookings
    if (data.guest_id !== user.id) {
      // Check if admin
      const { data: profile } = await admin
        .from('profiles').select('role').eq('id', user.id).single()
      if (profile?.role !== 'admin') {
        return NextResponse.json({ data: null, error: 'Forbidden' }, { status: 403 })
      }
    }

    return NextResponse.json({ data, error: null })
  } catch (err) {
    console.error('[GET /api/bookings/[id]]', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}

/**
 * PATCH /api/bookings/:id
 * Body: { action: 'cancel' | 'admin_update', status?, admin_notes? }
 * - Guests can only cancel their own pending/confirmed bookings
 * - Admins can update any field
 */
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ data: null, error: 'Authentication required' }, { status: 401 })
    }

    const body   = await request.json()
    const admin  = createAdminClient()

    // Fetch current booking
    const { data: booking, error: fetchErr } = await admin
      .from('bookings').select('*').eq('id', params.id).single()

    if (fetchErr || !booking) {
      return NextResponse.json({ data: null, error: 'Booking not found' }, { status: 404 })
    }

    // Determine role
    const { data: profile } = await admin.from('profiles').select('role').eq('id', user.id).single()
    const isAdmin = profile?.role === 'admin'
    const isOwner = booking.guest_id === user.id

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ data: null, error: 'Forbidden' }, { status: 403 })
    }

    // ── Guest cancellation ────────────────────────────────────
    if (body.action === 'cancel') {
      if (!isOwner && !isAdmin) {
        return NextResponse.json({ data: null, error: 'Forbidden' }, { status: 403 })
      }
      if (!['pending', 'confirmed'].includes(booking.status)) {
        return NextResponse.json(
          { data: null, error: `Cannot cancel a booking with status '${booking.status}'` },
          { status: 409 }
        )
      }

      const { data: updated, error: updateErr } = await admin
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', params.id)
        .select()
        .single()

      if (updateErr) {
        return NextResponse.json({ data: null, error: 'Failed to cancel booking' }, { status: 500 })
      }

      sendBookingCancellation(updated).catch((e) =>
        console.error('[email] sendBookingCancellation failed:', e)
      )

      return NextResponse.json({ data: updated, error: null })
    }

    // ── Admin update ──────────────────────────────────────────
    if (body.action === 'admin_update') {
      if (!isAdmin) {
        return NextResponse.json({ data: null, error: 'Admin access required' }, { status: 403 })
      }

      const allowedFields = ['status', 'admin_notes', 'payment_status']
      const updates: Record<string, unknown> = {}
      for (const field of allowedFields) {
        if (field in body) updates[field] = body[field]
      }

      if (Object.keys(updates).length === 0) {
        return NextResponse.json({ data: null, error: 'No valid fields to update' }, { status: 422 })
      }

      const { data: updated, error: updateErr } = await admin
        .from('bookings').update(updates).eq('id', params.id).select().single()

      if (updateErr) {
        return NextResponse.json({ data: null, error: 'Failed to update booking' }, { status: 500 })
      }

      return NextResponse.json({ data: updated, error: null })
    }

    return NextResponse.json({ data: null, error: 'Unknown action' }, { status: 422 })
  } catch (err) {
    console.error('[PATCH /api/bookings/[id]]', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}
