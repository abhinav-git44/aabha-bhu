import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase      = createClient()
  const adminSupabase = createAdminClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const today = new Date().toISOString().split('T')[0]

  const [
    bookingsResult,
    paymentsResult,
    roomsResult,
    todayCheckinsResult,
    todayCheckoutsResult,
    monthlyResult,
    recentResult,
  ] = await Promise.all([
    adminSupabase.from('bookings').select('status', { count: 'exact' }),
    adminSupabase.from('payments').select('amount, status'),
    adminSupabase.from('rooms').select('id, is_active', { count: 'exact' }),
    adminSupabase.from('bookings').select('id', { count: 'exact' })
      .eq('check_in', today)
      .in('status', ['confirmed', 'checked_in']),
    adminSupabase.from('bookings').select('id', { count: 'exact' })
      .eq('check_out', today)
      .eq('status', 'checked_in'),
    adminSupabase.from('payments')
      .select('amount, created_at')
      .eq('status', 'paid')
      .gte('created_at', new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString()),
    adminSupabase.from('bookings')
      .select('id, booking_ref, status, check_in, check_out, total_amount, created_at, profiles(full_name), rooms(room_number, name)')
      .order('created_at', { ascending: false })
      .limit(10),
  ])

  // Revenue
  const totalRevenue = (paymentsResult.data ?? [])
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + (p.amount || 0), 0)

  // Booking status counts
  const bookings = bookingsResult.data ?? []
  const statusCounts = {
    pending:    bookings.filter(b => b.status === 'pending').length,
    confirmed:  bookings.filter(b => b.status === 'confirmed').length,
    checked_in: bookings.filter(b => b.status === 'checked_in').length,
    checked_out:bookings.filter(b => b.status === 'checked_out').length,
    cancelled:  bookings.filter(b => b.status === 'cancelled').length,
  }

  // Monthly revenue (last 6 months)
  const monthlyRevenue: Record<string, number> = {}
  ;(monthlyResult.data ?? []).forEach(p => {
    const month = p.created_at.slice(0, 7) // YYYY-MM
    monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (p.amount || 0)
  })
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    const key = d.toISOString().slice(0, 7)
    return {
      month: d.toLocaleString('default', { month: 'short' }),
      revenue: monthlyRevenue[key] || 0,
    }
  })

  // Occupancy: rooms with active booking today
  const activeToday = await adminSupabase
    .from('bookings')
    .select('room_id')
    .in('status', ['confirmed', 'checked_in'])
    .lte('check_in', today)
    .gt('check_out', today)

  const totalActiveRooms = (roomsResult.data ?? []).filter(r => r.is_active).length
  const occupiedRooms    = new Set(activeToday.data?.map(b => b.room_id) ?? []).size
  const occupancyRate    = totalActiveRooms > 0 ? Math.round((occupiedRooms / totalActiveRooms) * 100) : 0

  return NextResponse.json({
    totalRevenue,
    totalBookings:   bookings.length,
    pendingBookings: statusCounts.pending,
    todayCheckIns:   todayCheckinsResult.count ?? 0,
    todayCheckOuts:  todayCheckoutsResult.count ?? 0,
    occupancyRate,
    statusCounts,
    monthlyRevenue:  monthlyData,
    recentBookings:  recentResult.data ?? [],
  })
}
