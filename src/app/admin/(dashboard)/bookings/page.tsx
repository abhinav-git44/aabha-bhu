'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Search, Filter, RefreshCw, Eye, Check, X, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

const TABS = ['all', 'pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'] as const
type Tab = typeof TABS[number]

const STATUS_STYLE: Record<string, string> = {
  pending:     'bg-amber-100 text-amber-700',
  confirmed:   'bg-blue-100 text-blue-700',
  checked_in:  'bg-green-100 text-green-700',
  checked_out: 'bg-gray-100 text-gray-600',
  cancelled:   'bg-red-100 text-red-700',
}

export default function BookingsPage() {
  const [tab,      setTab]      = useState<Tab>('all')
  const [search,   setSearch]   = useState('')
  const [bookings, setBookings] = useState<any[]>([])
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(1)
  const [loading,  setLoading]  = useState(true)
  const [actioning, setActioning] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (tab !== 'all') params.set('status', tab)
    if (search) params.set('search', search)
    const res  = await fetch(`/api/admin/bookings?${params}`)
    const data = await res.json()
    setBookings(data.data ?? [])
    setTotal(data.total ?? 0)
    setLoading(false)
  }, [tab, search, page])

  useEffect(() => { setPage(1) }, [tab, search])
  useEffect(() => { load() }, [load])

  async function updateStatus(id: string, action: string) {
    setActioning(id)
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'admin_update', status: action }),
    })
    setActioning(null)
    load()
  }

  const pages = Math.ceil(total / 20)

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Bookings</h1>
          <p className="text-sm text-gray-400 mt-0.5">{total} total bookings</p>
        </div>
        <button onClick={load} className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        {/* Status Tabs */}
        <div className="flex overflow-x-auto border-b border-gray-100">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-shrink-0 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-colors ${
                tab === t ? 'border-primary text-primary' : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}>
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="p-3">
          <div className="relative max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search ref or guest…"
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* Table */}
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
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5 font-mono text-xs text-gray-600">{b.booking_ref}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-gray-800">{b.profiles?.full_name}</p>
                      <p className="text-xs text-gray-400">{b.profiles?.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 hidden md:table-cell text-gray-600 text-xs">
                      {b.rooms?.room_number} — {b.rooms?.name}
                    </td>
                    <td className="px-5 py-3.5 hidden lg:table-cell text-gray-500 text-xs">
                      {formatDate(b.check_in)} → {formatDate(b.check_out)}
                      <br />{b.total_nights}N
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-700 text-xs">{formatCurrency(b.total_amount)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLE[b.status]}`}>
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <Link href={`/admin/bookings/${b.id}`}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="View">
                          <Eye size={13} />
                        </Link>
                        {b.status === 'pending' && (
                          <>
                            <button
                              onClick={() => updateStatus(b.id, 'confirmed')}
                              disabled={actioning === b.id}
                              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Approve">
                              <Check size={13} />
                            </button>
                            <button
                              onClick={() => updateStatus(b.id, 'cancelled')}
                              disabled={actioning === b.id}
                              className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Reject">
                              <X size={13} />
                            </button>
                          </>
                        )}
                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => updateStatus(b.id, 'checked_in')}
                            disabled={actioning === b.id}
                            className="px-2 py-1 text-xs text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition-colors font-medium">
                            Check In
                          </button>
                        )}
                        {b.status === 'checked_in' && (
                          <button
                            onClick={() => updateStatus(b.id, 'checked_out')}
                            disabled={actioning === b.id}
                            className="px-2 py-1 text-xs text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium">
                            Check Out
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {bookings.length === 0 && (
                  <tr><td colSpan={7} className="px-5 py-12 text-center text-gray-400">No bookings found</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
            <p className="text-xs text-gray-400">Page {page} of {pages}</p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">
                <ChevronLeft size={14} />
              </button>
              <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}
                className="p-1.5 border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-gray-50">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
