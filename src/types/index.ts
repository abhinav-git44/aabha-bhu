// ── Domain Types ─────────────────────────────────────────────

export interface Profile {
  id:         string
  full_name:  string
  email:      string
  phone?:     string
  id_type?:   'aadhaar' | 'passport' | 'pan' | 'employee_id' | 'voter_id' | 'driving_license' | 'other'
  id_number?: string
  role:       'guest' | 'admin'
  created_at: string
  updated_at: string
}

export interface RoomCategory {
  id:           string
  name:         string
  description?: string
  base_price:   number
  max_adults:   number
  max_children: number
  sort_order:   number
}

export interface Room {
  id:              string
  category_id?:    string
  room_number:     string
  name:            string
  floor?:          number
  description?:    string
  price_per_night: number
  max_adults:      number
  max_children:    number
  amenities:       string[]
  images:          string[]
  is_active:       boolean
  is_featured:     boolean
  created_at:      string
  // joined
  room_categories?: RoomCategory
}

export interface Booking {
  id:               string
  booking_ref:      string
  guest_id?:        string
  room_id:          string
  check_in:         string
  check_out:        string
  num_adults:       number
  num_children:     number
  price_per_night:  number
  total_nights:     number
  subtotal:         number
  gst_rate:         number
  gst_amount:       number
  total_amount:     number
  guest_name:       string
  guest_email:      string
  guest_phone?:     string
  id_type?:         string
  id_number?:       string
  purpose_of_visit?: string
  special_requests?: string
  status:           BookingStatus
  payment_status:   'unpaid' | 'paid' | 'refunded' | 'failed'
  admin_notes?:     string
  created_at:       string
  updated_at:       string
  // joined
  rooms?:           Room
  profiles?:        Profile
  payments?:        Payment[]
}

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'checked_in'
  | 'checked_out'
  | 'no_show'

export interface Payment {
  id:                  string
  booking_id:          string
  razorpay_order_id?:  string
  razorpay_payment_id?: string
  razorpay_signature?: string
  amount:              number
  currency:            string
  status:              'created' | 'paid' | 'failed' | 'refunded'
  payment_method?:     string
  paid_at?:            string
  created_at:          string
}

export interface AvailabilityBlock {
  id:         string
  room_id:    string
  start_date: string
  end_date:   string
  reason?:    string
  created_at: string
}

// ── Booking Flow State ────────────────────────────────────────

export interface BookingDraft {
  // Step 1
  roomId:       string | null
  room:         Room | null
  checkIn:      string
  checkOut:     string
  numAdults:    number
  numChildren:  number

  // Step 2 — guest info
  guestName:       string
  guestEmail:      string
  guestPhone:      string
  idType:          string
  idNumber:        string
  purposeOfVisit:  string
  specialRequests: string

  // Computed pricing
  totalNights:  number
  subtotal:     number
  gstAmount:    number
  totalAmount:  number

  // After booking is created server-side
  bookingId:   string | null
  bookingRef:  string | null

  // Razorpay
  razorpayOrderId: string | null
}

// ── API Response shapes ───────────────────────────────────────

export interface ApiSuccess<T> {
  data: T
  error: null
}

export interface ApiError {
  data: null
  error: string
  code?: string
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

// ── Razorpay (client-side window object) ─────────────────────

export interface RazorpayOptions {
  key:          string
  amount:       number
  currency:     string
  name:         string
  description:  string
  order_id:     string
  prefill: {
    name:   string
    email:  string
    contact: string
  }
  theme: { color: string }
  handler: (response: RazorpayPaymentResponse) => void
  modal?: { ondismiss?: () => void }
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string
  razorpay_order_id:   string
  razorpay_signature:  string
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => { open(): void }
  }
}
