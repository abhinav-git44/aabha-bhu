import { Resend } from 'resend'
import type { Booking } from '@/types'
import { format } from 'date-fns'

const getResend = () => new Resend(process.env.RESEND_API_KEY)

const FROM  = 'AABHA BHU Guest House <noreply@aabhabhuguesthouse.in>'
const BRAND = { primary: '#800020', gold: '#C9A84C', cream: '#FDF8F3' }

// ── Shared HTML layout ────────────────────────────────────────
function wrapEmail(content: string, previewText = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>AABHA BHU Guest House</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f0;font-family:'Segoe UI',Arial,sans-serif;">
  ${previewText ? `<div style="display:none;max-height:0;overflow:hidden;">${previewText}</div>` : ''}
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f0;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#800020 0%,#1C0A0A 60%,#800020 100%);padding:32px 40px;text-align:center;">
            <p style="margin:0;font-size:11px;letter-spacing:4px;color:#C9A84C;text-transform:uppercase;font-weight:600;">BANARAS HINDU UNIVERSITY</p>
            <h1 style="margin:8px 0 4px;font-size:28px;color:#ffffff;font-weight:700;letter-spacing:1px;">AABHA BHU</h1>
            <p style="margin:0;font-size:11px;letter-spacing:3px;color:#C9A84C80;text-transform:uppercase;">Guest House</p>
            <div style="width:60px;height:2px;background:linear-gradient(to right,#C9A84C,#E8D5A3,#C9A84C);margin:16px auto 0;"></div>
          </td>
        </tr>

        <!-- Body -->
        <tr><td style="padding:40px;">
          ${content}
        </td></tr>

        <!-- Footer -->
        <tr>
          <td style="background:#1C0A0A;padding:24px 40px;text-align:center;">
            <p style="margin:0 0 6px;color:#C9A84C;font-size:13px;font-weight:600;">AABHA BHU Guest House</p>
            <p style="margin:0 0 4px;color:#ffffff60;font-size:12px;">Banaras Hindu University, Varanasi — 221005, India</p>
            <p style="margin:0;color:#ffffff60;font-size:12px;">
              📞 +91 98765 43210 &nbsp;·&nbsp; ✉ guesthouse@bhu.ac.in
            </p>
            <p style="margin:12px 0 0;color:#ffffff40;font-size:11px;">
              © ${new Date().getFullYear()} AABHA BHU Guest House. All rights reserved.
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
}

// ── Booking Confirmation Email ────────────────────────────────
export async function sendBookingConfirmation(booking: Booking & { rooms?: { room_number: string; price_per_night: number } }) {
  const checkIn  = format(new Date(booking.check_in),  'd MMMM yyyy')
  const checkOut = format(new Date(booking.check_out), 'd MMMM yyyy')

  const body = `
    <h2 style="margin:0 0 4px;color:#800020;font-size:22px;font-weight:700;">Booking Confirmed! 🎉</h2>
    <p style="margin:0 0 24px;color:#666;font-size:14px;">Dear ${booking.guest_name}, your stay at AABHA BHU is confirmed.</p>

    <!-- Booking Ref Badge -->
    <div style="background:linear-gradient(135deg,#800020,#9C0028);border-radius:8px;padding:20px;text-align:center;margin-bottom:28px;">
      <p style="margin:0 0 4px;color:#C9A84C;font-size:11px;letter-spacing:3px;text-transform:uppercase;">Booking Reference</p>
      <p style="margin:0;color:#ffffff;font-size:28px;font-weight:700;letter-spacing:3px;font-family:monospace;">${booking.booking_ref}</p>
      <p style="margin:6px 0 0;color:#ffffff80;font-size:12px;">Keep this for your records</p>
    </div>

    <!-- Stay Details -->
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:24px;">
      <tr style="background:#FDF8F3;">
        <td colspan="2" style="padding:12px 20px;border-bottom:1px solid #e5e7eb;">
          <p style="margin:0;font-size:11px;letter-spacing:2px;color:#C9A84C;text-transform:uppercase;font-weight:600;">Stay Details</p>
        </td>
      </tr>
      ${[
        ['Room',         booking.rooms?.room_number ?? 'N/A'],
        ['Check-in',     checkIn + '  (from 12:00 PM)'],
        ['Check-out',    checkOut + '  (by 11:00 AM)'],
        ['Duration',     `${booking.total_nights} night${booking.total_nights !== 1 ? 's' : ''}`],
        ['Guests',       `${booking.num_adults} Adult${booking.num_adults !== 1 ? 's' : ''}${booking.num_children ? ` + ${booking.num_children} Child${booking.num_children !== 1 ? 'ren' : ''}` : ''}`],
        ['Purpose',      booking.purpose_of_visit ?? '—'],
      ].map(([k, v]) => `
        <tr>
          <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;color:#666;font-size:13px;width:40%;">${k}</td>
          <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;color:#1C0A0A;font-size:13px;font-weight:600;">${v}</td>
        </tr>`).join('')}
    </table>

    <!-- Price Breakdown -->
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-bottom:28px;">
      <tr style="background:#FDF8F3;">
        <td colspan="2" style="padding:12px 20px;border-bottom:1px solid #e5e7eb;">
          <p style="margin:0;font-size:11px;letter-spacing:2px;color:#C9A84C;text-transform:uppercase;font-weight:600;">Price Breakdown</p>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;color:#666;font-size:13px;">Room Charges (₹${booking.price_per_night.toLocaleString('en-IN')} × ${booking.total_nights} nights)</td>
        <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;color:#1C0A0A;font-size:13px;font-weight:600;text-align:right;">₹${booking.subtotal.toLocaleString('en-IN')}</td>
      </tr>
      <tr>
        <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;color:#666;font-size:13px;">GST (12%)</td>
        <td style="padding:12px 20px;border-bottom:1px solid #e5e7eb;color:#1C0A0A;font-size:13px;text-align:right;">₹${booking.gst_amount.toLocaleString('en-IN')}</td>
      </tr>
      <tr style="background:#800020;">
        <td style="padding:14px 20px;color:#ffffff;font-size:14px;font-weight:700;">Total Paid</td>
        <td style="padding:14px 20px;color:#C9A84C;font-size:18px;font-weight:700;text-align:right;">₹${booking.total_amount.toLocaleString('en-IN')}</td>
      </tr>
    </table>

    ${booking.special_requests ? `
    <div style="background:#FDF8F3;border-left:3px solid #C9A84C;padding:14px 20px;border-radius:0 8px 8px 0;margin-bottom:24px;">
      <p style="margin:0 0 4px;font-size:11px;letter-spacing:2px;color:#C9A84C;text-transform:uppercase;">Special Requests</p>
      <p style="margin:0;color:#555;font-size:13px;">${booking.special_requests}</p>
    </div>` : ''}

    <!-- Policies reminder -->
    <div style="background:#f9f9f9;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
      <p style="margin:0 0 8px;color:#800020;font-size:13px;font-weight:600;">📋 Important Reminders</p>
      <ul style="margin:0;padding-left:18px;color:#666;font-size:13px;line-height:1.7;">
        <li>Please carry a valid photo ID at check-in.</li>
        <li>Check-in time: 12:00 PM &nbsp;|&nbsp; Check-out: 11:00 AM</li>
        <li>Free cancellation up to 24 hours before check-in.</li>
        <li>The guest house is located inside BHU campus — carry this email for gate entry.</li>
      </ul>
    </div>

    <p style="margin:0;color:#666;font-size:13px;line-height:1.6;">
      For any assistance, contact us at <a href="tel:+919876543210" style="color:#800020;">+91 98765 43210</a> or
      <a href="mailto:guesthouse@bhu.ac.in" style="color:#800020;">guesthouse@bhu.ac.in</a>.
      We look forward to welcoming you!
    </p>
  `

  return getResend().emails.send({
    from:    FROM,
    to:      booking.guest_email,
    subject: `✅ Booking Confirmed — ${booking.booking_ref} | AABHA BHU Guest House`,
    html:    wrapEmail(body, `Your booking ${booking.booking_ref} is confirmed for ${checkIn}`),
  })
}

// ── Booking Pending / Awaiting Payment Email ──────────────────
export async function sendBookingPending(booking: Booking) {
  const body = `
    <h2 style="margin:0 0 4px;color:#800020;font-size:22px;">Booking Received!</h2>
    <p style="margin:0 0 24px;color:#666;font-size:14px;">
      Dear ${booking.guest_name}, we have received your booking request. Please complete payment to confirm your stay.
    </p>
    <div style="background:#FFF3CD;border:1px solid #FFC107;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
      <p style="margin:0;color:#856404;font-size:13px;">
        ⚠️ Your booking reference is <strong>${booking.booking_ref}</strong>.
        Payment is pending. Your room will be held for <strong>30 minutes</strong>.
      </p>
    </div>
    <p style="margin:0;color:#666;font-size:13px;">
      If you have already paid, please ignore this email.
      Contact us at <a href="mailto:guesthouse@bhu.ac.in" style="color:#800020;">guesthouse@bhu.ac.in</a> if you need help.
    </p>
  `

  return getResend().emails.send({
    from:    FROM,
    to:      booking.guest_email,
    subject: `⏳ Payment Pending — ${booking.booking_ref} | AABHA BHU`,
    html:    wrapEmail(body),
  })
}

// ── Booking Cancellation Email ────────────────────────────────
export async function sendBookingCancellation(booking: Booking) {
  const body = `
    <h2 style="margin:0 0 4px;color:#800020;font-size:22px;">Booking Cancelled</h2>
    <p style="margin:0 0 24px;color:#666;font-size:14px;">
      Dear ${booking.guest_name}, your booking <strong>${booking.booking_ref}</strong> has been cancelled.
    </p>
    <p style="margin:0;color:#666;font-size:13px;">
      If you believe this is an error or need to re-book, please visit our website or call us at
      <a href="tel:+919876543210" style="color:#800020;">+91 98765 43210</a>.
    </p>
  `

  return getResend().emails.send({
    from:    FROM,
    to:      booking.guest_email,
    subject: `❌ Booking Cancelled — ${booking.booking_ref} | AABHA BHU`,
    html:    wrapEmail(body),
  })
}
