'use client'

import { useState } from 'react'
import { Download, FileText, Loader2 } from 'lucide-react'

interface Props {
  bookingId: string
  bookingRef?: string
  variant?: 'primary' | 'outline' | 'ghost'
  className?: string
}

export default function InvoiceButton({ bookingId, bookingRef, variant = 'outline', className = '' }: Props) {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  async function handleDownload() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`/api/bookings/${bookingId}/invoice`)
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.error ?? 'Invoice not available')
        return
      }
      // Open in new tab so browser's print dialog can save as PDF
      const html    = await res.text()
      const blob    = new Blob([html], { type: 'text/html' })
      const url     = URL.createObjectURL(blob)
      const win     = window.open(url, '_blank')
      // Revoke after a short delay to avoid memory leak
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
      if (!win) setError('Pop-up blocked. Allow pop-ups and try again.')
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const BASE = 'inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-60'
  const VARIANTS = {
    primary: 'bg-primary text-white hover:bg-primary-dark shadow-sm',
    outline: 'border border-gray-200 text-gray-700 hover:border-primary hover:text-primary',
    ghost:   'text-primary hover:bg-primary/5',
  }

  return (
    <div className="inline-flex flex-col gap-1">
      <button
        onClick={handleDownload}
        disabled={loading}
        className={`${BASE} ${VARIANTS[variant]} ${className}`}
      >
        {loading
          ? <Loader2 size={15} className="animate-spin" />
          : <FileText size={15} />
        }
        {loading ? 'Generating…' : 'Download Invoice'}
        {!loading && <Download size={13} className="opacity-50" />}
      </button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
