import Razorpay from 'razorpay'
import { createHmac, timingSafeEqual } from 'crypto'

// Singleton — created once and reused across API route invocations
let razorpayInstance: Razorpay | null = null

export function getRazorpay(): Razorpay {
  if (!razorpayInstance) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay credentials are not configured in environment variables')
    }
    razorpayInstance = new Razorpay({
      key_id:     process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  }
  return razorpayInstance
}

/** Convert rupees to paisa (Razorpay uses smallest currency unit). */
export function toRazorpayAmount(rupees: number): number {
  return Math.round(rupees * 100)
}

/** Convert paisa back to rupees. */
export function fromRazorpayAmount(paisa: number): number {
  return paisa / 100
}

/**
 * Verify Razorpay payment signature (HMAC-SHA256).
 * Used after checkout.js callback to confirm the payment is genuine.
 * Body format: `${orderId}|${paymentId}`
 */
export function verifyRazorpaySignature(
  orderId:   string,
  paymentId: string,
  signature: string
): boolean {
  const body     = `${orderId}|${paymentId}`
  const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest('hex')

  // timingSafeEqual prevents timing-based attacks
  const a = Buffer.from(expected, 'hex')
  const b = Buffer.from(signature, 'hex')
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

/**
 * Verify Razorpay webhook signature (HMAC-SHA256).
 * Used to authenticate incoming webhook POST requests from Razorpay.
 * Signs the raw request body with RAZORPAY_WEBHOOK_SECRET.
 */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret) {
    console.error('[razorpay] RAZORPAY_WEBHOOK_SECRET is not set')
    return false
  }
  const expected = createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex')

  const a = Buffer.from(expected)
  const b = Buffer.from(signature)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
