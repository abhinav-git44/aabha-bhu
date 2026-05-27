'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { IndianRupee, TrendingUp, Clock, RefreshCw, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const STATUS_STYLE: Record<string, string> = {
  paid:    'bg-green-100 text-green-700',
  pending: 'bg-amber-100 text-amber-700',
  failed:  'bg-red-100 text-red-700',
  refunded:'bg-purple-100 text-purple-700',
}

const TABS = ['all', 'paid', 'pending', 'failed', 'refunded'] as const
type Tab = typeof TABS[number]

export default function PaymentsPage() {
  const [tab,      setTab]      = useState<Tab>('all')
  const [payments, setPayments] = useState<any[]>([])
  const [summary,  setSummary]  = useState({ total: 0, paid: 0, pending: 0 })
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(1)
  const [search,   setSearch]   = useState('')
  const [loading,  setLoading]  = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (tab !== 'all') params.set('payment_status', tab)
    if (search) params.set('search', search)

    // Fetch bookings with payment info
    const res  = await fetch(`/api/admin/bookings?${params}`)
    const data = await res.json()
    const bookings = data.data ?? []

    // Get payment summary from stats
    const statsRes  = await fetch('/api/admin/stats')
    const statsData = await statsRes.json()

    setPayments(bookings)
    setTotal(data.total ?? 0)
    setSummary({
      total:   statsData.totalRevenue ?? 0,
      paid:    statsData.totalRevenue ?? 0,
      pending: 0,
    })
    setLoading(false)
  }, [tab, search, page])

  useEffect(() => { setPage(1) }, [tab, search])
  useEffect(() => { load() }, [load])

  const pages = Math.ceil(total / 20)

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Payment Tracking</h1>
          <p className="text-sm text-gray-400 mt-0.5">Revenue and payment overview</p>
        </div>
        <button onClick={load} className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(summary.total)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <IndianRupee size={18} className="text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Paid</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{formatCurrency(summary.paid)}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <TrendingUp size={18} className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Bookings</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{total}</p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Clock size={18} className="text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-gray-100">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-shrink-0 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                tab === t ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="p-3">
          <div className="relative max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search booking ref…"
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                  <th className="px-5 py-3">Booking Ref</th>
                  <th className="px-5 py-3">Guest</th>
                  <th className="px-5 py-3 hidden md:table-cell">Room</th>
                  <th className="px-5 py-3 hidden lg:table-cell">Dates</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Booking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5">
                      <Link href={`/admin/bookings/${b.id}`}
                        className="font-mono text-xs text-primary hover:underline">{b.booking_ref}</Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800 text-xs">{b.profiles?.full_name}</p>
                      <p className="text-xs text-gray-400">{b.profiles?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600 text-xs hidden md:table-cell">
                      {b.rooms?.room_number} — {b.rooms?.name}
                    </td>
                    <td className="px-5 py-3.5 text-gray-500 text-xs hidden lg:table-cell">
                      {b.check_in} → {b.check_out}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-800">{formatCurrency(b.total_amount)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLE[b.payment_status] ?? 'bg-gray-100 text-gray-600'}`}>
                        {b.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        b.status === 'confirmed' || b.status === 'checked_in' ? 'bg-blue-100 text-blue-700' :
                        b.status === 'checked_out' ? 'bg-gray-100 text-gray-600' :
                        b.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">No records found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">Page {page} of {pages}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40">
                <ChevronLeft size={14} />
              </button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
