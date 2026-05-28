import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

/** GET /api/rooms
 *  Public — returns all available rooms with their categories.
 *  Optional query params: ?category=Deluxe&featured=true
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category  = searchParams.get('category')
    const featured  = searchParams.get('featured')

    const supabase = createAdminClient()

    let query = supabase
      .from('rooms')
      .select(`
        *,
        room_categories (
          id, name, description, base_price, max_adults, max_children
        )
      `)
      .eq('status', 'available')
      .order('price_per_night', { ascending: true })

    if (category) {
      query = query.eq('room_categories.name', category)
    }
    if (featured === 'true') {
      query = query.eq('is_featured', true)
    }

    const { data, error } = await query

    if (error) {
      console.error('[GET /api/rooms]', error)
      return NextResponse.json({ data: null, error: 'Failed to fetch rooms' }, { status: 500 })
    }

    return NextResponse.json({ data, error: null }, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    })
  } catch (err) {
    console.error('[GET /api/rooms] unexpected:', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}
