'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, UserPlus, Mail, Lock, User, Phone, AlertCircle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { registerSchema, type RegisterInput } from '@/lib/validations'

export default function RegisterPage() {
  const router   = useRouter()
  const supabase = createClient()

  const [showPwd,    setShowPwd]    = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [authError,  setAuthError]  = useState('')
  const [success,    setSuccess]    = useState(false)

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  })

  async function onSubmit(data: RegisterInput) {
    setAuthError('')

    const { error } = await supabase.auth.signUp({
      email:    data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          phone:     data.phone ?? '',
        },
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })

    if (error) {
      setAuthError(
        error.message.includes('already registered')
          ? 'This email is already registered. Please sign in instead.'
          : error.message
      )
      return
    }

    setSuccess(true)
  }

  if (success) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 size={40} className="text-green-500" />
          </div>
          <h1 className="heading-serif text-3xl text-primary font-bold mb-3">Check Your Email!</h1>
          <p className="text-gray-600 text-sm leading-relaxed mb-6">
            We&apos;ve sent a confirmation link to your email address.
            Click the link to activate your account and start booking.
          </p>
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-xl text-sm font-semibold hover:bg-primary-dark transition-all shadow-luxury"
          >
            Go to Sign In →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex flex-col items-center gap-1">
            <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center shadow-luxury">
              <span className="font-serif text-white font-bold text-2xl">A</span>
            </div>
            <p className="font-serif font-bold text-xl text-primary mt-2">AABHA BHU</p>
            <p className="text-gold text-xs tracking-[0.25em]">GUEST HOUSE</p>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-luxury border border-gray-100 p-8">
          <h1 className="heading-serif text-2xl text-primary font-bold text-center mb-1">Create Account</h1>
          <p className="text-gray-500 text-sm text-center mb-7">
            Register to book rooms and track your stay
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Full Name *
              </label>
              <div className="relative">
                <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register('full_name')}
                  placeholder="As per government ID"
                  className="input-luxury text-sm pl-9"
                  autoComplete="name"
                />
              </div>
              {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Email Address *
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="your@email.com"
                  className="input-luxury text-sm pl-9"
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Mobile Number
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">+91</span>
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  className="input-luxury text-sm pl-11"
                  autoComplete="tel"
                />
              </div>
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Password *
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register('password')}
                  type={showPwd ? 'text' : 'password'}
                  placeholder="At least 8 characters"
                  className="input-luxury text-sm pl-9 pr-10"
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                Confirm Password *
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  {...register('confirm_password')}
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  className="input-luxury text-sm pl-9 pr-10"
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.confirm_password && <p className="text-red-500 text-xs mt-1">{errors.confirm_password.message}</p>}
            </div>

            {/* Auth error */}
            {authError && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
                <AlertCircle size={14} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-red-600 text-xs">{authError}</p>
              </div>
            )}

            {/* Terms */}
            <p className="text-xs text-gray-400 text-center leading-relaxed">
              By registering you agree to our{' '}
              <Link href="/policies" className="text-primary hover:underline">Booking Policies</Link>
              {' '}and{' '}
              <Link href="/policies" className="text-primary hover:underline">Privacy Policy</Link>.
            </p>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-shimmer w-full flex items-center justify-center gap-2 bg-gold hover:bg-gold-dark text-white py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all shadow-gold hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0"
            >
              {isSubmitting ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserPlus size={16} />
                  Create Account
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-primary hover:text-gold font-semibold transition-colors">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
