'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { User, Mail, Phone, CreditCard, Briefcase, FileText, ChevronDown, ArrowLeft } from 'lucide-react'
import { guestInfoSchema, type GuestInfoInput } from '@/lib/validations'

interface Props {
  defaults: Partial<GuestInfoInput>
  onComplete: (data: GuestInfoInput) => void
  onBack: () => void
}

const ID_TYPES = [
  { value: 'aadhaar',          label: 'Aadhaar Card' },
  { value: 'passport',         label: 'Passport' },
  { value: 'employee_id',      label: 'Employee / Faculty ID' },
  { value: 'voter_id',         label: 'Voter ID' },
  { value: 'driving_license',  label: 'Driving License' },
]

const PURPOSES = [
  'Academic/Research',
  'Conference/Seminar',
  'Official Visit',
  'Medical Visit',
  'Personal',
  'Tourism',
  'Other',
]

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null
  return <p className="text-red-500 text-xs mt-1">{msg}</p>
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
      {children}
    </label>
  )
}

export default function StepGuestInfo({ defaults, onComplete, onBack }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GuestInfoInput>({
    resolver: zodResolver(guestInfoSchema),
    defaultValues: {
      guest_name:       defaults.guest_name       ?? '',
      guest_email:      defaults.guest_email      ?? '',
      guest_phone:      defaults.guest_phone      ?? '',
      id_type:          defaults.id_type          ?? 'aadhaar',
      id_number:        defaults.id_number        ?? '',
      purpose_of_visit: defaults.purpose_of_visit ?? 'Academic/Research',
      special_requests: defaults.special_requests ?? '',
      agree_policies:   defaults.agree_policies,
    },
  })

  return (
    <form onSubmit={handleSubmit(onComplete)} className="space-y-6" noValidate>
      <div>
        <h2 className="heading-serif text-2xl text-primary font-bold">Your Details</h2>
        <p className="text-gray-500 text-sm mt-1">
          Required for booking confirmation and ID verification at check-in.
        </p>
      </div>

      {/* Personal Info */}
      <div className="p-5 bg-cream rounded-xl border border-gray-100 space-y-4">
        <p className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-2">
          <User size={12} /> Personal Information
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Full Name */}
          <div>
            <Label><span className="flex items-center gap-1.5"><User size={10} /> Full Name *</span></Label>
            <input
              {...register('guest_name')}
              placeholder="As per your ID document"
              className="input-luxury text-sm"
            />
            <FieldError msg={errors.guest_name?.message} />
          </div>

          {/* Email */}
          <div>
            <Label><span className="flex items-center gap-1.5"><Mail size={10} /> Email Address *</span></Label>
            <input
              {...register('guest_email')}
              type="email"
              placeholder="Confirmation will be sent here"
              className="input-luxury text-sm"
            />
            <FieldError msg={errors.guest_email?.message} />
          </div>

          {/* Phone */}
          <div>
            <Label><span className="flex items-center gap-1.5"><Phone size={10} /> Mobile Number</span></Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">+91</span>
              <input
                {...register('guest_phone')}
                type="tel"
                placeholder="10-digit mobile number"
                maxLength={10}
                className="input-luxury text-sm pl-11"
              />
            </div>
            <FieldError msg={errors.guest_phone?.message} />
          </div>

          {/* Purpose */}
          <div>
            <Label><span className="flex items-center gap-1.5"><Briefcase size={10} /> Purpose of Visit *</span></Label>
            <div className="relative">
              <select {...register('purpose_of_visit')} className="input-luxury text-sm appearance-none pr-8">
                {PURPOSES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <FieldError msg={errors.purpose_of_visit?.message} />
          </div>
        </div>
      </div>

      {/* ID Verification */}
      <div className="p-5 bg-cream rounded-xl border border-gray-100 space-y-4">
        <p className="text-xs font-bold text-primary tracking-widest uppercase flex items-center gap-2">
          <CreditCard size={12} /> ID Proof (Required at check-in)
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>ID Type *</Label>
            <div className="relative">
              <select {...register('id_type')} className="input-luxury text-sm appearance-none pr-8">
                {ID_TYPES.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
            <FieldError msg={errors.id_type?.message} />
          </div>

          <div>
            <Label>ID Number *</Label>
            <input
              {...register('id_number')}
              placeholder="Enter your ID number"
              className="input-luxury text-sm"
            />
            <FieldError msg={errors.id_number?.message} />
          </div>
        </div>

        <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 mt-1">
          <CreditCard size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-amber-700 text-xs leading-relaxed">
            A valid photo ID is mandatory at check-in as per BHU Guest House policy.
            Your ID number is encrypted and stored securely.
          </p>
        </div>
      </div>

      {/* Special Requests */}
      <div>
        <Label><span className="flex items-center gap-1.5"><FileText size={10} /> Special Requests (optional)</span></Label>
        <textarea
          {...register('special_requests')}
          rows={3}
          placeholder="Any dietary preferences, accessibility needs, early check-in, etc."
          className="input-luxury text-sm resize-none"
        />
        <FieldError msg={errors.special_requests?.message} />
      </div>

      {/* Policies agreement */}
      <div>
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            {...register('agree_policies')}
            className="mt-1 w-4 h-4 accent-primary flex-shrink-0 cursor-pointer"
          />
          <span className="text-sm text-gray-600 leading-relaxed">
            I have read and agree to the{' '}
            <a href="/policies" target="_blank" className="text-primary hover:text-gold underline transition-colors">
              Booking & Cancellation Policies
            </a>
            {' '}of AABHA BHU Guest House. I confirm all information provided is accurate.
          </span>
        </label>
        <FieldError msg={errors.agree_policies?.message} />
      </div>

      {/* Navigation */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-2 border-2 border-gray-200 text-gray-600 hover:border-primary hover:text-primary px-6 py-3 rounded-lg text-sm font-semibold transition-all"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <button
          type="submit"
          className="btn-shimmer flex-1 bg-gold hover:bg-gold-dark text-white py-3 rounded-lg text-sm font-semibold tracking-wider transition-all shadow-gold hover:-translate-y-0.5"
        >
          Review Booking Summary →
        </button>
      </div>
    </form>
  )
}
