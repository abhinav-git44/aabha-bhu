'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect }       from 'react'
import ProgressBar  from './ProgressBar'
import StepDateRoom from './StepDateRoom'
import StepGuestInfo from './StepGuestInfo'
import StepSummary  from './StepSummary'
import StepPayment  from './StepPayment'
import { useBooking } from '@/hooks/useBooking'
import type { Room }  from '@/types'
import type { GuestInfoInput } from '@/lib/validations'

export default function BookingFlow() {
  const params  = useSearchParams()
  const roomIdParam = params.get('roomId') ?? ''

  const {
    draft, step, error, loading,
    setDraft, setStep,
    completeStep1, completeStep2,
    submitBooking, createPaymentOrder, verifyPayment,
  } = useBooking()

  // Pre-fill room from URL param on mount
  useEffect(() => {
    if (roomIdParam && !draft.roomId) {
      setDraft({ roomId: roomIdParam })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomIdParam])

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress indicator */}
      <ProgressBar current={step} />

      {/* ── Step 1: Dates & Room ── */}
      {step === 1 && (
        <StepDateRoom
          initialCheckIn={draft.checkIn}
          initialCheckOut={draft.checkOut}
          initialAdults={draft.numAdults}
          initialChildren={draft.numChildren}
          initialRoomId={draft.roomId ?? roomIdParam}
          onComplete={(
            room: Room,
            checkIn: string,
            checkOut: string,
            adults: number,
            children: number,
            pricing: { subtotal: number; gstAmount: number; totalAmount: number; totalNights: number }
          ) => completeStep1(room, checkIn, checkOut, adults, children, pricing)}
        />
      )}

      {/* ── Step 2: Guest Info ── */}
      {step === 2 && (
        <StepGuestInfo
          defaults={{
            guest_name:       draft.guestName,
            guest_email:      draft.guestEmail,
            guest_phone:      draft.guestPhone,
            id_type:          draft.idType as GuestInfoInput['id_type'],
            id_number:        draft.idNumber,
            purpose_of_visit: draft.purposeOfVisit as GuestInfoInput['purpose_of_visit'],
            special_requests: draft.specialRequests,
          }}
          onComplete={(info: GuestInfoInput) =>
            completeStep2({
              guestName:       info.guest_name,
              guestEmail:      info.guest_email,
              guestPhone:      info.guest_phone ?? '',
              idType:          info.id_type,
              idNumber:        info.id_number,
              purposeOfVisit:  info.purpose_of_visit,
              specialRequests: info.special_requests ?? '',
            })
          }
          onBack={() => setStep(1)}
        />
      )}

      {/* ── Step 3: Summary & Confirm ── */}
      {step === 3 && (
        <StepSummary
          draft={draft}
          onConfirm={async () => { await submitBooking() }}
          onBack={() => setStep(2)}
          loading={loading}
          error={error}
        />
      )}

      {/* ── Step 4: Payment ── */}
      {step === 4 && (
        <StepPayment
          draft={draft}
          createPaymentOrder={createPaymentOrder}
          verifyPayment={verifyPayment}
          error={error}
          loading={loading}
        />
      )}
    </div>
  )
}
