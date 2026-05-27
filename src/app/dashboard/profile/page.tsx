import type { Metadata } from 'next'
import { notFound }      from 'next/navigation'
import { User, Shield }  from 'lucide-react'
import ProfileForm       from './ProfileForm'
import { createClient }  from '@/lib/supabase/server'
import type { Profile }  from '@/types'

export const metadata: Metadata = {
  title: 'My Profile — AABHA BHU Guest House',
}

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) notFound()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) notFound()

  const memberSince = new Date(profile.created_at).toLocaleDateString('en-IN', {
    month: 'long',
    year:  'numeric',
  })

  return (
    <div className="max-w-xl space-y-6">

      {/* Profile card */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="bg-gradient-luxury px-6 py-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-white/15 border-2 border-gold/40 flex items-center justify-center flex-shrink-0">
            <span className="font-serif text-2xl font-bold text-gold">
              {(profile.full_name ?? profile.email).charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-white font-bold text-lg leading-tight">
              {profile.full_name ?? 'Guest'}
            </p>
            <p className="text-white/60 text-xs mt-0.5">{profile.email}</p>
            <p className="text-gold/70 text-xs mt-1 flex items-center gap-1">
              <Shield size={10} /> Member since {memberSince}
            </p>
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="flex items-center gap-2 mb-5">
            <User size={14} className="text-primary" />
            <p className="text-xs font-bold text-primary tracking-widest uppercase">Edit Profile</p>
          </div>
          <ProfileForm profile={profile as Profile} />
        </div>
      </div>

      {/* Security card */}
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="bg-cream px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <Shield size={14} className="text-primary" />
          <p className="text-xs font-bold text-primary tracking-widest uppercase">Security</p>
        </div>
        <div className="p-5 space-y-3 text-sm text-gray-600">
          <p>
            To change your password, sign out and use the{' '}
            <span className="font-semibold text-primary">Forgot Password</span> link on the login page.
          </p>
          <p className="text-gray-400 text-xs">
            Your account is secured with Supabase Auth. We never store your password in plain text.
          </p>
        </div>
      </div>
    </div>
  )
}
