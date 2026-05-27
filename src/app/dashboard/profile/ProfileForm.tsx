'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save, CheckCircle2 } from 'lucide-react'
import type { Profile } from '@/types'

const ID_TYPES = [
  { value: 'aadhaar',         label: 'Aadhaar Card' },
  { value: 'passport',        label: 'Passport' },
  { value: 'pan',             label: 'PAN Card' },
  { value: 'voter_id',        label: 'Voter ID' },
  { value: 'driving_license', label: 'Driving License' },
  { value: 'employee_id',     label: 'Employee / University ID' },
]

export default function ProfileForm({ profile }: { profile: Profile }) {
  const router  = useRouter()
  const [form,    setForm]    = useState({
    full_name: profile.full_name ?? '',
    phone:     profile.phone    ?? '',
    id_type:   profile.id_type  ?? '',
    id_number: profile.id_number ?? '',
  })
  const [loading, setLoading] = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setSaved(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.full_name.trim()) { setError('Full name is required'); return }
    setLoading(true)
    setError(null)
    try {
      const res  = await fetch('/api/dashboard/profile', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Failed to save'); setLoading(false); return }
      setSaved(true)
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Name */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide uppercase">
          Full Name <span className="text-red-400">*</span>
        </label>
        <input
          name="full_name"
          value={form.full_name}
          onChange={handleChange}
          placeholder="As per government ID"
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
        />
      </div>

      {/* Email (read-only) */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide uppercase">
          Email Address
        </label>
        <input
          value={profile.email}
          readOnly
          disabled
          className="w-full border border-gray-100 rounded-xl px-4 py-3 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
        />
        <p className="text-xs text-gray-400 mt-1">Email cannot be changed here.</p>
      </div>

      {/* Phone */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide uppercase">
          Phone Number
        </label>
        <div className="flex">
          <span className="border border-r-0 border-gray-200 rounded-l-xl px-3 py-3 text-sm text-gray-500 bg-gray-50">
            +91
          </span>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="10-digit mobile number"
            maxLength={10}
            inputMode="numeric"
            pattern="[0-9]{10}"
            className="flex-1 border border-gray-200 rounded-r-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
          />
        </div>
      </div>

      {/* ID document */}
      <div className="border-t border-gray-100 pt-5">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
          ID Document (for faster check-in)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide uppercase">
              ID Type
            </label>
            <select
              name="id_type"
              value={form.id_type}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all bg-white"
            >
              <option value="">Select type…</option>
              {ID_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 tracking-wide uppercase">
              ID Number
            </label>
            <input
              name="id_number"
              value={form.id_number}
              onChange={handleChange}
              placeholder="e.g. 1234 5678 9012"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <p className="text-red-500 text-sm bg-red-50 rounded-xl px-4 py-3">{error}</p>
      )}

      {/* Submit */}
      <div className="flex items-center gap-4 pt-1">
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-luxury disabled:opacity-60"
        >
          {loading ? (
            <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          ) : (
            <Save size={14} />
          )}
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
        {saved && (
          <span className="flex items-center gap-1.5 text-green-600 text-sm font-medium">
            <CheckCircle2 size={15} /> Saved successfully
          </span>
        )}
      </div>
    </form>
  )
}
