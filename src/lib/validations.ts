import { z } from 'zod'

// ── Reusable primitives ───────────────────────────────────────

const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)')

const futureDate = dateStr.refine((d) => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(d) >= today
}, 'Date must be today or in the future')

const indianPhone = z
  .string()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number')
  .or(z.string().length(0))
  .optional()

// ── Availability check ────────────────────────────────────────

export const availabilitySchema = z
  .object({
    room_id:   z.string().uuid('Invalid room ID'),
    check_in:  futureDate,
    check_out: dateStr,
  })
  .refine(
    (d) => new Date(d.check_out) > new Date(d.check_in),
    { message: 'Check-out must be after check-in', path: ['check_out'] }
  )
  .refine(
    (d) => {
      const nights =
        (new Date(d.check_out).getTime() - new Date(d.check_in).getTime()) /
        86_400_000
      return nights <= 30
    },
    { message: 'Maximum stay is 30 nights', path: ['check_out'] }
  )

export type AvailabilityInput = z.infer<typeof availabilitySchema>

// ── Guest info (Step 2) ───────────────────────────────────────

export const guestInfoSchema = z.object({
  guest_name:       z.string().min(2, 'Name must be at least 2 characters').max(100),
  guest_email:      z.string().email('Enter a valid email address'),
  guest_phone:      indianPhone,
  id_type:          z.enum(['aadhaar','passport','employee_id','voter_id','driving_license']),
  id_number:        z.string().min(4, 'ID number is required').max(30),
  purpose_of_visit: z.enum([
    'Academic/Research',
    'Conference/Seminar',
    'Official Visit',
    'Medical Visit',
    'Personal',
    'Tourism',
    'Other',
  ]),
  special_requests: z.string().max(500).optional(),
  agree_policies:   z.literal(true, { errorMap: () => ({ message: 'You must accept the booking policies' }) }),
})

export type GuestInfoInput = z.infer<typeof guestInfoSchema>

// ── Create booking (server-side, from API route) ──────────────

export const createBookingSchema = z
  .object({
    room_id:          z.string().uuid(),
    check_in:         futureDate,
    check_out:        dateStr,
    num_adults:       z.number().int().min(1).max(4),
    num_children:     z.number().int().min(0).max(4),
    guest_name:       z.string().min(2).max(100),
    guest_email:      z.string().email(),
    guest_phone:      z.string().optional(),
    id_type:          z.string().optional(),
    id_number:        z.string().optional(),
    purpose_of_visit: z.string().optional(),
    special_requests: z.string().max(500).optional(),
  })
  .refine((d) => new Date(d.check_out) > new Date(d.check_in), {
    message: 'Check-out must be after check-in',
    path: ['check_out'],
  })

export type CreateBookingInput = z.infer<typeof createBookingSchema>

// ── Payment order ─────────────────────────────────────────────

export const createOrderSchema = z.object({
  booking_id: z.string().uuid(),
})

// ── Payment verify ────────────────────────────────────────────

export const verifyPaymentSchema = z.object({
  booking_id:          z.string().uuid(),
  razorpay_order_id:   z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature:  z.string().min(1),
})

export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>

// ── Contact form ──────────────────────────────────────────────

export const contactSchema = z.object({
  name:    z.string().min(2).max(100),
  email:   z.string().email(),
  phone:   indianPhone,
  subject: z.string().max(100).optional(),
  message: z.string().min(10).max(1000),
})

export type ContactInput = z.infer<typeof contactSchema>

// ── Auth ──────────────────────────────────────────────────────

export const loginSchema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export const registerSchema = z
  .object({
    full_name:        z.string().min(2, 'Name must be at least 2 characters').max(100),
    email:            z.string().email('Enter a valid email'),
    phone:            indianPhone,
    password:         z.string().min(8, 'Password must be at least 8 characters'),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  })

export type LoginInput    = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
