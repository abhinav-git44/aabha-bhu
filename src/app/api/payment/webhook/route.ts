import { type NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { verifyWebhookSignature, fromRazorpayAmount } from '@/lib/razorpay'
import { sendBookingConfirmation, sendBookingCancellation } from '@/lib/email'

/**
 * POST /api/payment/webhook
 *
 * Razorpay sends signed webhook events here for:
 *   payment.captured  → confirm booking (reliability net when frontend redirect fails)
 *   payment.failed    → mark payment failed, keep booking pending so guest can retry
 *   refund.created    → mark payment refunded, cancel booking
 *
 * Security:
 *   - Signature verified with RAZORPAY_WEBHOOK_SECRET using HMAC-SHA256 + timingSafeEqual
 *   - Raw body is read before JSON parsing (signature covers raw bytes)
 *   - All DB operations use admin client (service role, bypasses RLS)
 *   - All handlers are idempotent
 *
 * Razorpay requires a 200 response within 5 seconds; non-200 triggers retries.
 */
export async function POST(req: NextRequest) {
  // ── Read raw body BEFORE json() ────────────────────────────
  const rawBody  = await req.text()
  const signature = req.headers.get('x-razorpay-signature') ?? ''

  // ── Verify webhook authenticity ────────────────────────────
  if (!verifyWebhookSignature(rawBody, signature)) {
    console.warn('[webhook] Rejected: invalid signature')
    // Return 200 so Razorpay stops retrying a genuinely invalid request
    return NextResponse.json({ received: false, reason: 'invalid_signature' }, { status: 200 })
  }

  let event: RazorpayWebhookEvent
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ received: false, reason: 'bad_json' }, { status: 200 })
  }

  console.log(`[webhook] Event received: ${event.event} | id: ${event.payload?.payment?.entity?.id ?? event.payload?.refund?.entity?.id ?? '?'}`)

  const admin = createAdminClient()

  try {
    switch (event.event) {
      case 'payment.captured':
        await handlePaymentCaptured(admin, event.payload.payment!.entity)
        break

      case 'payment.failed':
        await handlePaymentFailed(admin, event.payload.payment!.entity)
        break

      case 'refund.created':
      case 'refund.processed':
        await handleRefund(admin, event.payload.refund!.entity)
        break

      default:
        console.log(`[webhook] Unhandled event: ${event.event}`)
    }
  } catch (err) {
    console.error(`[webhook] Handler error for ${event.event}:`, err)
    // Still return 200 — returning 4xx/5xx would cause Razorpay to retry indefinitely
  }

  return NextResponse.json({ received: true })
}

// ─────────────────────────────────────────────────────────────────────────────
// Event handlers
// ─────────────────────────────────────────────────────────────────────────────

async function handlePaymentCaptured(
  admin: ReturnType<typeof createAdminClient>,
  payment: RazorpayPaymentEntity
) {
  const { razorpay_order_id, id: paymentId, method } = payment

  // Find the payment record by Razorpay order ID
  const { data: payRecord, error: payErr } = await admin
    .from('payments')
    .select('id, booking_id, status, amount')
    .eq('razorpay_order_id', razorpay_order_id)
    .single()

  if (payErr || !payRecord) {
    console.error(`[webhook] payment.captured: no payment record for order ${razorpay_order_id}`)
    return
  }

  // Idempotency — already processed
  if (payRecord.status === 'paid') {
    console.log(`[webhook] payment.captured: already paid, skipping (booking ${payRecord.booking_id})`)
    return
  }

  const now = new Date().toISOString()

  // Update payment record
  await admin
    .from('payments')
    .update({
      razorpay_payment_id: paymentId,
      status:              'paid',
      payment_method:      method ?? null,
      paid_at:             now,
    })
    .eq('id', payRecord.id)

  // Confirm the booking (idempotent — only updates if not already confirmed)
  const { data: booking, error: bookingErr } = await admin
    .from('bookings')
    .update({ status: 'confirmed', payment_status: 'paid', updated_at: now })
    .eq('id', payRecord.booking_id)
    .neq('status', 'confirmed')   // skip if already confirmed
    .select('*, rooms(room_number, name, price_per_night)')
    .single()

  if (bookingErr) {
    // If no rows matched, booking was already confirmed — that's fine
    console.log(`[webhook] payment.captured: booking ${payRecord.booking_id} was already confirmed`)
    return
  }

  console.log(`[webhook] Booking confirmed: ${booking.booking_ref} via webhook`)

  // Send confirmation email (non-blocking)
  sendBookingConfirmation(booking).catch((e) =>
    console.error('[webhook] sendBookingConfirmation failed:', e)
  )
}

async function handlePaymentFailed(
  admin: ReturnType<typeof createAdminClient>,
  payment: RazorpayPaymentEntity
) {
  const { razorpay_order_id, id: paymentId, error_code, error_description } = payment

  const { data: payRecord } = await admin
    .from('payments')
    .select('id, booking_id, status')
    .eq('razorpay_order_id', razorpay_order_id)
    .single()

  if (!payRecord || payRecord.status === 'failed') return

  await admin
    .from('payments')
    .update({
      razorpay_payment_id: paymentId,
      status:              'failed',
    })
    .eq('id', payRecord.id)

  // Keep booking in 'pending' so the guest can retry payment
  // Log for support team visibility
  console.warn(
    `[webhook] Payment failed for booking ${payRecord.booking_id}: ` +
    `code=${error_code} desc="${error_description}"`
  )
}

async function handleRefund(
  admin: ReturnType<typeof createAdminClient>,
  refund: RazorpayRefundEntity
) {
  const { payment_id, amount } = refund

  const { data: payRecord } = await admin
    .from('payments')
    .select('id, booking_id, status, amount')
    .eq('razorpay_payment_id', payment_id)
    .single()

  if (!payRecord || payRecord.status === 'refunded') return

  await admin
    .from('payments')
    .update({ status: 'refunded' })
    .eq('id', payRecord.id)

  // Cancel the booking on full refund
  const refundedRupees = fromRazorpayAmount(amount)
  if (refundedRupees >= payRecord.amount) {
    const { data: booking } = await admin
      .from('bookings')
      .update({ status: 'cancelled', payment_status: 'refunded' })
      .eq('id', payRecord.booking_id)
      .select('*, rooms(room_number)')
      .single()

    if (booking) {
      sendBookingCancellation(booking).catch((e) =>
        console.error('[webhook] sendBookingCancellation failed:', e)
      )
    }
  }

  console.log(`[webhook] Refund processed for payment ${payment_id}, ₹${refundedRupees}`)
}

// ─────────────────────────────────────────────────────────────────────────────
// Webhook payload types (subset of Razorpay schema)
// ─────────────────────────────────────────────────────────────────────────────

interface RazorpayPaymentEntity {
  id:                  string
  razorpay_order_id:   string
  order_id:            string
  amount:              number
  currency:            string
  status:              string
  method?:             string
  error_code?:         string
  error_description?:  string
  email?:              string
  contact?:            string
}

interface RazorpayRefundEntity {
  id:          string
  payment_id:  string
  amount:      number
  currency:    string
  status:      string
}

interface RazorpayWebhookEvent {
  event:    string
  payload: {
    payment?: { entity: RazorpayPaymentEntity }
    refund?:  { entity: RazorpayRefundEntity }
  }
}
