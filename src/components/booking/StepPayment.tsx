'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Shield, CreditCard, Smartphone, Building2, AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import type { BookingDraft, RazorpayOptions } from '@/types'

interface Props {
  draft:              BookingDraft
  createPaymentOrder: () => Promise<{
    order_id: string; amount: number; currency: string; key_id: string; booking_ref: string;
    prefill: { name: string; email: string; contact: string }
  } | null>
  verifyPayment: (payload: {
    razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string
  }) => Promise<{ success: boolean; bookingRef?: string }>
  error: string | null
  loading: boolean
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-sdk')) { resolve(true); return }
    const script = document.createElement('script')
    script.id  = 'razorpay-sdk'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload  = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function StepPayment({ draft, createPaymentOrder, verifyPayment, error, loading }: Props) {
  const router = useRouter()
  const [scriptReady,  setScriptReady]  = useState(false)
  const [localError,   setLocalError]   = useState<string | null>(null)
  const [payLoading,   setPayLoading]   = useState(false)
  const [orderLoading, setOrderLoading] = useState(false)

  useEffect(() => {
    loadRazorpayScript().then(setScriptReady)
  }, [])

  async function handlePay() {
    if (!scriptReady) {
      setLocalError('Payment system is loading — please try again in a moment.')
      return
    }
    if (!draft.bookingId) {
      setLocalError('Booking ID missing. Please go back and try again.')
      return
    }

    setLocalError(null)
    setOrderLoading(true)

    const orderData = await createPaymentOrder()
    setOrderLoading(false)

    if (!orderData) {
      setLocalError(error ?? 'Could not create payment order. Please try again.')
      return
    }

    const options: RazorpayOptions = {
      key:         orderData.key_id,
      amount:      orderData.amount,
      currency:    orderData.currency,
      name:        'AABHA BHU Guest House',
      description: `Booking ${orderData.booking_ref}`,
      order_id:    orderData.order_id,
      prefill:     orderData.prefill,
      theme:       { color: '#800020' },
      modal: {
        ondismiss: () => {
          setLocalError('Payment was cancelled. Your booking is still held for 30 minutes.')
        },
      },
      handler: async (response) => {
        setPayLoading(true)
        const result = await verifyPayment({
          razorpay_order_id:   response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature:  response.razorpay_signature,
        })
        setPayLoading(false)

        if (result.success) {
          router.push(`/booking/confirmation/${draft.bookingId}`)
        } else {
          setLocalError(
            'Payment was received but verification failed. ' +
            'Please contact us with your payment ID: ' + response.razorpay_payment_id
          )
        }
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  }

  const displayError = localError ?? error

  return (
    <div className="space-y-6">
      <div>
        <h2 className="heading-serif text-2xl text-primary font-bold">Secure Payment</h2>
        <p className="text-gray-500 text-sm mt-1">
          Your payment is processed securely by Razorpay. AABHA BHU never stores card details.
        </p>
      </div>

      {/* Amount display */}
      <div className="bg-gradient-luxury rounded-xl p-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A84C' fill-opacity='1'%3E%3Cpath d='M20 0L21 9L27 3L22 10L31 9L24 13L31 17L22 16L27 23L21 17L20 26L19 17L13 23L18 16L9 17L16 13L9 9L18 10L13 3L19 9Z'/%3E%3C/g%3E%3C/svg%3E")` }}
        />
        <p className="text-white/70 text-xs tracking-widest uppercase mb-2">Amount to Pay</p>
        <p className="font-serif text-5xl font-bold text-white mb-1">
          ₹{draft.totalAmount.toLocaleString('en-IN')}
        </p>
        <p className="text-white/50 text-xs">
          Booking Ref: <span className="font-mono font-bold text-gold">{draft.bookingRef ?? '—'}</span>
        </p>
      </div>

      {/* Booking summary mini */}
      {draft.room && (
        <div className="bg-cream rounded-xl p-4 border border-gray-100 grid grid-cols-3 gap-3 text-center text-sm">
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Room</p>
            <p className="font-semibold text-gray-800">{draft.room.room_number}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Nights</p>
            <p className="font-semibold text-gray-800">{draft.totalNights}</p>
          </div>
          <div>
            <p className="text-gray-400 text-xs mb-0.5">Guests</p>
            <p className="font-semibold text-gray-800">{draft.numAdults + draft.numChildren}</p>
          </div>
        </div>
      )}

      {/* Payment methods info */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Accepted Payment Methods</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Smartphone, label: 'UPI',          sub: 'PhonePe, GPay, Paytm' },
            { icon: CreditCard, label: 'Cards',         sub: 'Visa, Mastercard, RuPay' },
            { icon: Building2,  label: 'Net Banking',   sub: '60+ Banks supported' },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={label} className="border border-gray-200 rounded-xl p-3 text-center hover:border-gold transition-colors">
              <Icon size={20} className="text-primary mx-auto mb-1.5" />
              <p className="text-xs font-semibold text-gray-700">{label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">{sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Error */}
      {displayError && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg p-3">
          <AlertCircle size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-red-600 text-sm">{displayError}</p>
        </div>
      )}

      {/* Pay Button */}
      <button
        onClick={handlePay}
        disabled={orderLoading || payLoading || !scriptReady}
        className="btn-shimmer w-full flex items-center justify-center gap-3 bg-gold hover:bg-gold-dark text-white py-4 rounded-xl text-base font-bold tracking-wide transition-all shadow-gold hover:-translate-y-0.5 disabled:opacity-60 disabled:translate-y-0"
      >
        {orderLoading || payLoading ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            {orderLoading ? 'Creating Order...' : 'Verifying Payment...'}
          </>
        ) : !scriptReady ? (
          <>
            <RefreshCw size={18} className="animate-spin" />
            Loading Payment System...
          </>
        ) : (
          <>
            <Shield size={18} />
            Pay ₹{draft.totalAmount.toLocaleString('en-IN')} Securely
          </>
        )}
      </button>

      {/* Security badges */}
      <div className="flex items-center justify-center gap-3 pt-1">
        <Shield size={14} className="text-green-500" />
        <p className="text-xs text-gray-400 text-center">
          256-bit SSL encrypted · Secured by Razorpay · PCI DSS compliant
        </p>
      </div>

      {/* Test mode notice (remove in production) */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-blue-700 text-xs font-semibold mb-1">🧪 Test Mode Active</p>
        <p className="text-blue-600 text-xs leading-relaxed">
          Use card <strong>4111 1111 1111 1111</strong>, any future expiry, CVV <strong>123</strong>.
          For UPI test, use <strong>success@razorpay</strong>.
        </p>
      </div>
    </div>
  )
}
