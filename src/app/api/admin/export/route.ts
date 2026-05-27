import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? createAdminClient() : null
}

function toCSV(headers: string[], rows: string[][]): string {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
  return [
    headers.map(escape).join(','),
    ...rows.map(row => row.map(escape).join(',')),
  ].join('\n')
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const type      = searchParams.get('type') ?? 'bookings'
  const startDate = searchParams.get('start') ?? ''
  const endDate   = searchParams.get('end') ?? ''

  if (type === 'bookings') {
    let query = admin
      .from('bookings')
      .select('booking_ref, status, check_in, check_out, total_nights, total_amount, payment_status, num_adults, num_children, created_at, profiles(full_name, email, phone), rooms(room_number, name)')
      .order('created_at', { ascending: false })

    if (startDate) query = query.gte('check_in', startDate)
    if (endDate)   query = query.lte('check_out', endDate)

    const { data } = await query

    const headers = ['Booking Ref', 'Guest Name', 'Email', 'Phone', 'Room', 'Check-in', 'Check-out', 'Nights', 'Amount', 'Payment', 'Booking Status', 'Created At']
    const rows = (data ?? []).map((b: any) => [
      b.booking_ref,
      b.profiles?.full_name ?? '',
      b.profiles?.email ?? '',
      b.profiles?.phone ?? '',
      `${b.rooms?.room_number} - ${b.rooms?.name}`,
      b.check_in,
      b.check_out,
      String(b.total_nights),
      String(b.total_amount),
      b.payment_status,
      b.status,
      new Date(b.created_at).toLocaleString('en-IN'),
    ])

    const csv = toCSV(headers, rows)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="bookings-${Date.now()}.csv"`,
      },
    })
  }

  if (type === 'revenue') {
    let query = admin
      .from('payments')
      .select('id, amount, status, razorpay_order_id, razorpay_payment_id, created_at, bookings(booking_ref, profiles(full_name, email))')
      .order('created_at', { ascending: false })

    if (startDate) query = query.gte('created_at', startDate)
    if (endDate)   query = query.lte('created_at', endDate + 'T23:59:59')

    const { data } = await query

    const headers = ['Payment ID', 'Booking Ref', 'Guest Name', 'Amount', 'Status', 'Razorpay Order', 'Razorpay Payment', 'Date']
    const rows = (data ?? []).map((p: any) => [
      p.id,
      (p.bookings as any)?.booking_ref ?? '',
      (p.bookings as any)?.profiles?.full_name ?? '',
      String(p.amount),
      p.status,
      p.razorpay_order_id ?? '',
      p.razorpay_payment_id ?? '',
      new Date(p.created_at).toLocaleString('en-IN'),
    ])

    const csv = toCSV(headers, rows)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="revenue-${Date.now()}.csv"`,
      },
    })
  }

  if (type === 'guests') {
    const { data } = await admin
      .from('profiles')
      .select('full_name, email, phone, created_at')
      .neq('role', 'admin')
      .order('created_at', { ascending: false })

    const headers = ['Full Name', 'Email', 'Phone', 'Registered On']
    const rows = (data ?? []).map((p: any) => [
      p.full_name ?? '',
      p.email ?? '',
      p.phone ?? '',
      new Date(p.created_at).toLocaleDateString('en-IN'),
    ])

    const csv = toCSV(headers, rows)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="guests-${Date.now()}.csv"`,
      },
    })
  }

  return NextResponse.json({ error: 'Invalid report type' }, { status: 400 })
}
