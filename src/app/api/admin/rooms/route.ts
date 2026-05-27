import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import { z } from 'zod'

async function requireAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? createAdminClient() : null
}

const roomSchema = z.object({
  category_id:     z.string().uuid(),
  room_number:     z.string().min(1).max(10),
  name:            z.string().min(1).max(100),
  description:     z.string().optional(),
  floor:           z.number().int().min(0).optional(),
  max_adults:      z.number().int().min(1).max(10),
  max_children:    z.number().int().min(0).max(10),
  price_per_night: z.number().positive(),
  amenities:       z.array(z.string()).optional(),
  images:          z.array(z.string().url()).optional(),
  is_active:       z.boolean().optional(),
})

export async function GET() {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { data, error } = await admin
    .from('rooms')
    .select('*, room_categories(name, slug)')
    .order('room_number')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body   = await req.json()
  const parsed = roomSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 })

  const { data, error } = await admin.from('rooms').insert(parsed.data).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
