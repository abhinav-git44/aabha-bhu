import { type NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

// Routes that require the user to be logged in
const PROTECTED_GUEST   = ['/booking', '/dashboard']
// Routes that require admin role (login page is excluded below)
const PROTECTED_ADMIN   = ['/admin']
const ADMIN_PUBLIC      = ['/admin/login']
// Routes only for unauthenticated users (redirect if already logged in)
const AUTH_ROUTES       = ['/auth/login', '/auth/register']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // If Supabase is not configured (env vars missing), pass through silently
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!supabaseUrl || !supabaseKey) return NextResponse.next({ request })

  // Build a response we can mutate (for cookie refresh)
  let response = NextResponse.next({ request })

  let user = null
  try {
    // Create Supabase client that can read/write cookies
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request })
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: any) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    })

    // Refresh the session (this keeps the JWT alive)
    const { data } = await supabase.auth.getUser()
    user = data.user

    // ── Protect guest routes ──────────────────────────────────
    const needsAuth = PROTECTED_GUEST.some((p) => pathname.startsWith(p))
    if (needsAuth && !user) {
      const loginUrl = new URL('/auth/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // ── Protect admin routes ──────────────────────────────────
    const isAdminPublic = ADMIN_PUBLIC.some((p) => pathname.startsWith(p))
    const needsAdmin = !isAdminPublic && PROTECTED_ADMIN.some((p) => pathname.startsWith(p))

    if (isAdminPublic && user) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      if (profile?.role === 'admin') return NextResponse.redirect(new URL('/admin', request.url))
    }

    if (needsAdmin) {
      if (!user) return NextResponse.redirect(new URL('/admin/login', request.url))
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      if (profile?.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    }

    // ── Redirect already-logged-in users away from auth pages ─
    const isAuthRoute = AUTH_ROUTES.some((p) => pathname.startsWith(p))
    if (isAuthRoute && user) {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  } catch {
    // If Supabase call fails for any reason, fail open rather than crash
    return NextResponse.next({ request })
  }

  return response
}

export const config = {
  matcher: [
    // Match everything except static files and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
