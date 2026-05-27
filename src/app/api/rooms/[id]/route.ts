import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'

/** GET /api/rooms/:id — Public single room detail */
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createAdminClient()

    const { data, error } = await supabase
      .from('rooms')
      .select(`
        *,
        room_categories (
          id, name, description, base_price, max_adults, max_children
        )
      `)
      .eq('id', params.id)
      .eq('status', 'available')
      .single()

    if (error || !data) {
      return NextResponse.json({ data: null, error: 'Room not found' }, { status: 404 })
    }

    return NextResponse.json({ data, error: null })
  } catch (err) {
    console.error('[GET /api/rooms/[id]]', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}
