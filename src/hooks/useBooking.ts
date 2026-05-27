'use client'

import { useState, useCallback } from 'react'
import type { BookingDraft, Room } from '@/types'

const STORAGE_KEY = 'aabha_booking_draft'

const EMPTY_DRAFT: BookingDraft = {
  roomId:          null,
  room:            null,
  checkIn:         '',
  checkOut:        '',
  numAdults:       2,
  numChildren:     0,
  guestName:       '',
  guestEmail:      '',
  guestPhone:      '',
  idType:          'aadhaar',
  idNumber:        '',
  purposeOfVisit:  'Academic/Research',
  specialRequests: '',
  totalNights:     0,
  subtotal:        0,
  gstAmount:       0,
  totalAmount:     0,
  bookingId:       null,
  bookingRef:      null,
  razorpayOrderId: null,
}

function safeParseDraft(): BookingDraft {
  try {
    if (typeof window === 'undefined') return EMPTY_DRAFT
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...EMPTY_DRAFT, ...JSON.parse(raw) } : EMPTY_DRAFT
  } catch {
    return EMPTY_DRAFT
  }
}

function persistDraft(draft: BookingDraft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft))
  } catch { /* quota exceeded */ }
}

export function useBooking() {
  const [draft, setDraftState] = useState<BookingDraft>(() => safeParseDraft())
  const [step,  setStep]        = useState(1)
  const [error, setError]       = useState<string | null>(null)
  const [loading, setLoading]   = useState(false)

  const setDraft = useCallback((updates: Partial<BookingDraft>) => {
    setDraftState((prev) => {
      const next = { ...prev, ...updates }
      persistDraft(next)
      return next
    })
  }, [])

  const reset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setDraftState(EMPTY_DRAFT)
    setStep(1)
    setError(null)
  }, [])

  // ── Step 1 complete: dates + room selected ────────────────────
  const completeStep1 = useCallback((
    room: Room,
    checkIn: string,
    checkOut: string,
    numAdults: number,
    numChildren: number,
    pricing: { subtotal: number; gstAmount: number; totalAmount: number; totalNights: number }
  ) => {
    setDraft({
      roomId:      room.id,
      room,
      checkIn,
      checkOut,
      numAdults,
      numChildren,
      ...pricing,
    })
    setStep(2)
    setError(null)
  }, [setDraft])

  // ── Step 2 complete: guest info filled ────────────────────────
  const completeStep2 = useCallback((guestInfo: {
    guestName: string
    guestEmail: string
    guestPhone: string
    idType: string
    idNumber: string
    purposeOfVisit: string
    specialRequests: string
  }) => {
    setDraft(guestInfo)
    setStep(3)
    setError(null)
  }, [setDraft])

  // ── Step 3: create booking via API ───────────────────────────
  const submitBooking = useCallback(async (): Promise<boolean> => {
    if (!draft.room || !draft.checkIn || !draft.checkOut) {
      setError('Missing booking details')
      return false
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/bookings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          room_id:          draft.roomId,
          check_in:         draft.checkIn,
          check_out:        draft.checkOut,
          num_adults:       draft.numAdults,
          num_children:     draft.numChildren,
          guest_name:       draft.guestName,
          guest_email:      draft.guestEmail,
          guest_phone:      draft.guestPhone,
          id_type:          draft.idType,
          id_number:        draft.idNumber,
          purpose_of_visit: draft.purposeOfVisit,
          special_requests: draft.specialRequests,
        }),
      })

      const json = await res.json()

      if (!res.ok || json.error) {
        setError(json.error ?? 'Failed to create booking')
        return false
      }

      setDraft({
        bookingId:  json.data.booking_id,
        bookingRef: json.data.booking_ref,
      })
      setStep(4)
      return true
    } catch (e) {
      setError('Network error — please check your connection')
      return false
    } finally {
      setLoading(false)
    }
  }, [draft, setDraft])

  // ── Step 4: create Razorpay order ────────────────────────────
  const createPaymentOrder = useCallback(async () => {
    if (!draft.bookingId) return null

    setLoading(true)
    setError(null)

    try {
      const res  = await fetch('/api/payment/create-order', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: draft.bookingId }),
      })
      const json = await res.json()

      if (!res.ok || json.error) {
        setError(json.error ?? 'Failed to create payment order')
        return null
      }

      setDraft({ razorpayOrderId: json.data.order_id })
      return json.data
    } catch {
      setError('Network error — please try again')
      return null
    } finally {
      setLoading(false)
    }
  }, [draft.bookingId, setDraft])

  // ── Verify payment after Razorpay success ─────────────────────
  const verifyPayment = useCallback(async (payload: {
    razorpay_order_id:   string
    razorpay_payment_id: string
    razorpay_signature:  string
  }): Promise<{ success: boolean; bookingRef?: string }> => {
    if (!draft.bookingId) return { success: false }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/payment/verify', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: draft.bookingId, ...payload }),
      })
      const json = await res.json()

      if (!res.ok || json.error) {
        setError(json.error ?? 'Payment verification failed')
        return { success: false }
      }

      return { success: true, bookingRef: json.data.booking_ref }
    } catch {
      setError('Network error during payment verification')
      return { success: false }
    } finally {
      setLoading(false)
    }
  }, [draft.bookingId])

  return {
    draft,
    step,
    error,
    loading,
    setStep,
    setError,
    setDraft,
    reset,
    completeStep1,
    completeStep2,
    submitBooking,
    createPaymentOrder,
    verifyPayment,
  }
}
