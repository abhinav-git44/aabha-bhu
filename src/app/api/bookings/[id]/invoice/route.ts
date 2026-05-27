import { type NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

/**
 * GET /api/bookings/:id/invoice
 * Returns a print-ready HTML invoice for confirmed/paid bookings.
 * Auth required — only the booking owner or admin can download.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()

  // Fetch booking with all joins
  const { data: booking, error } = await admin
    .from('bookings')
    .select(`
      *,
      rooms(room_number, name, floor, room_categories(name)),
      profiles(full_name, email, phone),
      payments(razorpay_payment_id, status, paid_at, payment_method, amount)
    `)
    .eq('id', params.id)
    .single()

  if (error || !booking) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Auth: owner or admin
  const { data: profile } = await admin.from('profiles').select('role').eq('id', user.id).single()
  if (booking.guest_id !== user.id && profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  // Only confirmed or checked-out bookings get invoices
  if (!['confirmed', 'checked_in', 'checked_out'].includes(booking.status)) {
    return NextResponse.json({ error: 'Invoice only available for confirmed bookings' }, { status: 409 })
  }

  const paidPayment = (booking.payments ?? []).find((p: any) => p.status === 'paid')
  const gstRate     = 12  // 12% GST on hotel accommodation (6% CGST + 6% SGST)
  const subtotal    = booking.price_per_night * booking.total_nights
  const gstAmount   = booking.gst_amount ?? Math.round(subtotal * gstRate / 100)
  const total       = booking.total_amount

  const fmtCurrency = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

  const fmtDate = (d: string) =>
    new Date(d + (d.includes('T') ? '' : 'T00:00:00')).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric',
    })

  const invoiceDate = paidPayment?.paid_at
    ? fmtDate(paidPayment.paid_at)
    : fmtDate(new Date().toISOString())

  const paymentMethod = paidPayment?.payment_method
    ? paidPayment.payment_method.charAt(0).toUpperCase() + paidPayment.payment_method.slice(1)
    : 'Online'

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Invoice ${booking.booking_ref} — AABHA BHU</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    font-size: 13px;
    color: #1a1a1a;
    background: #f5f5f5;
    padding: 2rem;
  }
  .page {
    max-width: 720px;
    margin: 0 auto;
    background: #fff;
    box-shadow: 0 4px 32px rgba(0,0,0,0.08);
    border-radius: 8px;
    overflow: hidden;
  }

  /* Header */
  .header {
    background: #800020;
    color: #fff;
    padding: 2rem 2.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .brand-logo {
    width: 48px; height: 48px;
    background: rgba(201,168,76,0.2);
    border: 2px solid #C9A84C;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-family: Georgia, serif;
    font-size: 22px; font-weight: bold;
    color: #C9A84C;
    flex-shrink: 0;
  }
  .brand-text { margin-left: 1rem; }
  .brand-text h1 { font-family: Georgia, serif; font-size: 20px; letter-spacing: 1px; color: #fff; }
  .brand-text p  { font-size: 10px; letter-spacing: 3px; color: #C9A84C; text-transform: uppercase; margin-top: 2px; }
  .invoice-label { text-align: right; }
  .invoice-label .word { font-size: 22px; font-weight: 700; letter-spacing: 2px; color: #C9A84C; }
  .invoice-label .ref  { font-family: monospace; font-size: 13px; color: rgba(255,255,255,0.7); margin-top: 4px; }
  .invoice-label .date { font-size: 11px; color: rgba(255,255,255,0.5); margin-top: 2px; }

  /* Gold bar */
  .gold-bar { height: 4px; background: linear-gradient(90deg, #C9A84C, #E8D5A3, #C9A84C); }

  /* Body */
  .body { padding: 2rem 2.5rem; }

  /* Info grid */
  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    margin-bottom: 2rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #e5e7eb;
  }
  .info-block h3 { font-size: 10px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #9ca3af; margin-bottom: 0.5rem; }
  .info-block p  { font-size: 13px; color: #374151; line-height: 1.6; }
  .info-block .name { font-weight: 700; font-size: 14px; color: #111827; }

  /* Stay details */
  .stay-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1rem;
    margin-bottom: 2rem;
    padding: 1rem 1.25rem;
    background: #fdf8f3;
    border-radius: 8px;
    border: 1px solid #f0e6d3;
  }
  .stay-item { text-align: center; }
  .stay-item .label { font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #9ca3af; margin-bottom: 4px; }
  .stay-item .value { font-weight: 700; font-size: 13px; color: #1a1a1a; }

  /* Invoice table */
  table { width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; }
  thead th {
    background: #f9fafb;
    padding: 0.6rem 1rem;
    text-align: left;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1px;
    text-transform: uppercase;
    color: #6b7280;
    border-bottom: 2px solid #e5e7eb;
  }
  thead th:last-child { text-align: right; }
  tbody td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f3f4f6;
    color: #374151;
    font-size: 13px;
  }
  tbody td:last-child { text-align: right; font-weight: 600; }
  tbody tr:last-child td { border-bottom: none; }

  /* Totals */
  .totals { margin-left: auto; width: 280px; }
  .total-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.35rem 0;
    font-size: 13px;
    color: #6b7280;
  }
  .total-row.subtotal { border-top: 1px solid #e5e7eb; padding-top: 0.75rem; margin-top: 0.25rem; }
  .total-row.grand {
    background: #800020;
    color: #fff;
    padding: 0.75rem 1rem;
    border-radius: 8px;
    margin-top: 0.5rem;
    font-weight: 700;
    font-size: 15px;
  }
  .total-row .gst-note { font-size: 10px; color: #9ca3af; }

  /* Payment confirmation */
  .payment-box {
    margin-top: 2rem;
    padding: 1rem 1.25rem;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
  .paid-stamp {
    background: #16a34a;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 2px;
    padding: 4px 10px;
    border-radius: 4px;
    text-transform: uppercase;
    flex-shrink: 0;
  }
  .payment-details { font-size: 12px; color: #166534; }
  .payment-details span { font-family: monospace; }

  /* Footer */
  .footer {
    margin-top: 2.5rem;
    padding-top: 1.5rem;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 1rem;
  }
  .footer-note { font-size: 11px; color: #9ca3af; line-height: 1.6; }
  .footer-note strong { color: #6b7280; }
  .contact-info { text-align: right; font-size: 11px; color: #9ca3af; line-height: 1.6; }

  /* Print button */
  .print-bar {
    background: #f9fafb;
    border-top: 1px solid #e5e7eb;
    padding: 1rem 2.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }
  .print-bar p { font-size: 12px; color: #6b7280; }
  .print-btn {
    background: #800020;
    color: #fff;
    border: none;
    padding: 0.6rem 1.5rem;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .print-btn:hover { background: #600018; }

  @media print {
    body { background: #fff; padding: 0; }
    .page { box-shadow: none; border-radius: 0; max-width: 100%; }
    .print-bar { display: none; }
  }
</style>
</head>
<body>
<div class="page">
  <!-- Header -->
  <div class="header">
    <div style="display:flex;align-items:center">
      <div class="brand-logo">A</div>
      <div class="brand-text">
        <h1>AABHA BHU</h1>
        <p>Guest House</p>
      </div>
    </div>
    <div class="invoice-label">
      <div class="word">INVOICE</div>
      <div class="ref">${booking.booking_ref}</div>
      <div class="date">${invoiceDate}</div>
    </div>
  </div>
  <div class="gold-bar"></div>

  <!-- Body -->
  <div class="body">

    <!-- Guest & Property Info -->
    <div class="info-grid">
      <div class="info-block">
        <h3>Billed To</h3>
        <p class="name">${booking.guest_name || booking.profiles?.full_name || '—'}</p>
        <p>${booking.guest_email || booking.profiles?.email || ''}</p>
        <p>${booking.guest_phone ? '+91 ' + booking.guest_phone : (booking.profiles?.phone ? '+91 ' + booking.profiles.phone : '')}</p>
        ${booking.id_type ? `<p style="margin-top:4px;font-size:11px;color:#9ca3af">${booking.id_type.toUpperCase()}: ${booking.id_number ?? '—'}</p>` : ''}
      </div>
      <div class="info-block" style="text-align:right">
        <h3>From</h3>
        <p class="name">AABHA BHU Guest House</p>
        <p>Banaras Hindu University</p>
        <p>Varanasi, UP 221005</p>
        <p style="margin-top:4px;font-size:11px;color:#9ca3af">GSTIN: 09AAECA1234A1Z5</p>
      </div>
    </div>

    <!-- Stay Summary -->
    <div class="stay-grid">
      <div class="stay-item">
        <div class="label">Room</div>
        <div class="value">${booking.rooms?.room_number ?? '—'}</div>
      </div>
      <div class="stay-item">
        <div class="label">Check-in</div>
        <div class="value">${fmtDate(booking.check_in)}</div>
      </div>
      <div class="stay-item">
        <div class="label">Check-out</div>
        <div class="value">${fmtDate(booking.check_out)}</div>
      </div>
      <div class="stay-item">
        <div class="label">Nights</div>
        <div class="value">${booking.total_nights}</div>
      </div>
    </div>

    <!-- Charges Table -->
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Rate</th>
          <th>Qty</th>
          <th>Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <strong>Room ${booking.rooms?.room_number} — ${booking.rooms?.name ?? ''}</strong>
            <br><span style="font-size:11px;color:#9ca3af">${booking.rooms?.room_categories?.name ?? ''} · ${booking.num_adults} Adult${booking.num_adults > 1 ? 's' : ''}${booking.num_children > 0 ? ', ' + booking.num_children + ' Child' : ''}</span>
          </td>
          <td>${fmtCurrency(booking.price_per_night)}/night</td>
          <td>${booking.total_nights} night${booking.total_nights > 1 ? 's' : ''}</td>
          <td>${fmtCurrency(subtotal)}</td>
        </tr>
      </tbody>
    </table>

    <!-- Totals -->
    <div class="totals">
      <div class="total-row subtotal">
        <span>Subtotal</span>
        <span>${fmtCurrency(subtotal)}</span>
      </div>
      <div class="total-row">
        <span>CGST @ 6% <span class="gst-note">(on accommodation)</span></span>
        <span>${fmtCurrency(gstAmount / 2)}</span>
      </div>
      <div class="total-row">
        <span>SGST @ 6%</span>
        <span>${fmtCurrency(gstAmount / 2)}</span>
      </div>
      <div class="total-row grand">
        <span>Total Paid</span>
        <span>${fmtCurrency(total)}</span>
      </div>
    </div>

    <!-- Payment Confirmation -->
    ${paidPayment ? `
    <div class="payment-box">
      <div class="paid-stamp">✓ PAID</div>
      <div class="payment-details">
        Payment received via <strong>${paymentMethod}</strong>${paidPayment.paid_at ? ' on ' + fmtDate(paidPayment.paid_at) : ''}.
        ${paidPayment.razorpay_payment_id ? '<br>Transaction ID: <span>' + paidPayment.razorpay_payment_id + '</span>' : ''}
      </div>
    </div>` : ''}

    <!-- Footer -->
    <div class="footer">
      <div class="footer-note">
        <strong>Terms & Conditions:</strong><br>
        Check-in: 12:00 PM · Check-out: 11:00 AM<br>
        Cancellation: 24h before check-in for full refund.<br>
        This is a computer-generated invoice. No signature required.
      </div>
      <div class="contact-info">
        aabhabhu@bhu.ac.in<br>
        +91 94150 XXXXX<br>
        www.aabhabhu.com
      </div>
    </div>
  </div>

  <!-- Print Bar -->
  <div class="print-bar">
    <p>Thank you for staying with us at AABHA BHU Guest House, BHU Varanasi.</p>
    <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
  </div>
</div>
</body>
</html>`

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-cache',
    },
  })
}
