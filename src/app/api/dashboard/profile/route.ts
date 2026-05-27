import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/** PATCH /api/dashboard/profile — Update the logged-in user's profile */
export async function PATCH(request: Request) {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ data: null, error: 'Authentication required' }, { status: 401 })
    }

    const body = await request.json()

    // Only allow safe fields
    const updates: Record<string, unknown> = {}
    if (typeof body.full_name === 'string' && body.full_name.trim()) {
      updates.full_name = body.full_name.trim()
    }
    if (typeof body.phone === 'string') {
      updates.phone = body.phone.trim() || null
    }
    if (typeof body.id_type === 'string') {
      updates.id_type = body.id_type || null
    }
    if (typeof body.id_number === 'string') {
      updates.id_number = body.id_number.trim() || null
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ data: null, error: 'No valid fields to update' }, { status: 422 })
    }

    // full_name is required
    if ('full_name' in body && !updates.full_name) {
      return NextResponse.json({ data: null, error: 'Full name cannot be empty' }, { status: 422 })
    }

    updates.updated_at = new Date().toISOString()

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      console.error('[PATCH /api/dashboard/profile]', error)
      return NextResponse.json({ data: null, error: 'Failed to update profile' }, { status: 500 })
    }

    return NextResponse.json({ data, error: null })
  } catch (err) {
    console.error('[PATCH /api/dashboard/profile]', err)
    return NextResponse.json({ data: null, error: 'Internal server error' }, { status: 500 })
  }
}
