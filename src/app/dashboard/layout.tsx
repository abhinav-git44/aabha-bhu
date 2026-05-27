import { redirect }    from 'next/navigation'
import type { Metadata } from 'next'
import Navbar          from '@/components/layout/Navbar'
import Footer          from '@/components/layout/Footer'
import DashboardNav    from './DashboardNav'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'My Dashboard — AABHA BHU Guest House',
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login?redirect=/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .single()

  const displayName = profile?.full_name ?? user.email?.split('@')[0] ?? 'Guest'

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      <Navbar />

      {/* Hero band */}
      <div className="pt-24 lg:pt-28 bg-gradient-luxury">
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8">
          <p className="text-gold/80 text-xs tracking-[0.2em] uppercase mb-1.5">Welcome back</p>
          <h1 className="heading-serif text-3xl md:text-4xl text-white font-bold">{displayName}</h1>
          <p className="text-white/50 text-sm mt-1">{profile?.email ?? user.email}</p>
        </div>
      </div>

      <div className="h-0.5 bg-gradient-gold" />

      <DashboardNav />

      <main className="max-w-5xl mx-auto w-full px-4 md:px-6 py-8 flex-1">
        {children}
      </main>

      <Footer />
    </div>
  )
}
