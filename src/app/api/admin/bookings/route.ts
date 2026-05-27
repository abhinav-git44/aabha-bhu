import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? createAdminClient() : null
}

export async function GET(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const status    = searchParams.get('status')
  const search    = searchParams.get('search')
  const startDate = searchParams.get('start')
  const endDate   = searchParams.get('end')
  const page      = parseInt(searchParams.get('page') ?? '1')
  const limit     = 20

  let query = admin
    .from('bookings')
    .select(`
      id, booking_ref, status, check_in, check_out,
      total_nights, total_amount, payment_status,
      num_adults, num_children, created_at,
      profiles(id, full_name, email, phone),
      rooms(id, room_number, name, room_categories(name))
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  if (status && status !== 'all') query = query.eq('status', status)
  if (startDate) query = query.gte('check_in', startDate)
  if (endDate)   query = query.lte('check_out', endDate)
  if (search) {
    query = query.or(`booking_ref.ilike.%${search}%,profiles.full_name.ilike.%${search}%`)
  }

  const { data, error, count } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data, total: count, page, limit })
}
