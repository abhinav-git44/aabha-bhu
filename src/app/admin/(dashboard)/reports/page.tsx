'use client'

import { useEffect, useState } from 'react'
import { Download, BarChart3, FileText, Users, IndianRupee, TrendingUp, Calendar } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const REPORTS = [
  {
    id:       'bookings',
    icon:     FileText,
    title:    'Booking Report',
    desc:     'All bookings with guest info, dates, status, and amounts',
    color:    'text-blue-600',
    bg:       'bg-blue-50',
  },
  {
    id:       'revenue',
    icon:     IndianRupee,
    title:    'Revenue Report',
    desc:     'Payment history with Razorpay transaction IDs',
    color:    'text-green-600',
    bg:       'bg-green-50',
  },
  {
    id:       'guests',
    icon:     Users,
    title:    'Guest Report',
    desc:     'Registered guest profiles and contact details',
    color:    'text-purple-600',
    bg:       'bg-purple-50',
  },
]

export default function ReportsPage() {
  const [startDate, setStartDate] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - 1)
    return d.toISOString().split('T')[0]
  })
  const [endDate,   setEndDate]   = useState(() => new Date().toISOString().split('T')[0])
  const [stats,     setStats]     = useState<any>(null)
  const [loading,   setLoading]   = useState(true)
  const [downloading, setDownloading] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(setStats)
      .finally(() => setLoading(false))
  }, [])

  async function download(type: string) {
    setDownloading(type)
    const params = new URLSearchParams({ type, start: startDate, end: endDate })
    const res    = await fetch(`/api/admin/export?${params}`)
    const blob   = await res.blob()
    const url    = URL.createObjectURL(blob)
    const a      = document.createElement('a')
    a.href       = url
    a.download   = `${type}-report-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    setDownloading(null)
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Reports & Export</h1>
        <p className="text-sm text-gray-400 mt-0.5">Download data exports in CSV format</p>
      </div>

      {/* Stats overview */}
      {!loading && stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue',   value: formatCurrency(stats.totalRevenue),  icon: IndianRupee, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Total Bookings',  value: stats.totalBookings,                 icon: Calendar,    color: 'text-blue-600',  bg: 'bg-blue-50'  },
            { label: 'Confirmed',       value: stats.statusCounts?.confirmed ?? 0,  icon: TrendingUp,  color: 'text-primary',   bg: 'bg-primary/10' },
            { label: 'Occupancy Rate',  value: `${stats.occupancyRate}%`,           icon: BarChart3,   color: 'text-amber-600', bg: 'bg-amber-50' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-7 h-7 rounded-lg ${bg} flex items-center justify-center`}>
                  <Icon size={14} className={color} />
                </div>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
              <p className="text-xl font-bold text-gray-800">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Date Range */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Date Range for Export</h2>
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-xs text-gray-400 mb-1">From</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">To</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary" />
          </div>
          <div className="flex gap-2 mt-4">
            {['Last 7 days', 'Last 30 days', 'This month', 'All time'].map((label, i) => (
              <button key={label} onClick={() => {
                const d = new Date()
                const s = new Date()
                if (i === 0) s.setDate(d.getDate() - 7)
                else if (i === 1) s.setDate(d.getDate() - 30)
                else if (i === 2) s.setDate(1)
                else { s.setFullYear(2020, 0, 1) }
                setStartDate(s.toISOString().split('T')[0])
                setEndDate(d.toISOString().split('T')[0])
              }}
                className="px-3 py-1.5 text-xs text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-primary/40 transition-colors">
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Export Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {REPORTS.map(({ id, icon: Icon, title, desc, color, bg }) => (
          <div key={id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col">
            <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center mb-4`}>
              <Icon size={20} className={color} />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">{title}</h3>
            <p className="text-xs text-gray-400 flex-1 mb-4">{desc}</p>
            <button
              onClick={() => download(id)}
              disabled={downloading === id}
              className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:border-primary hover:text-primary text-gray-600 py-2.5 rounded-lg text-sm font-semibold transition-all disabled:opacity-60"
            >
              {downloading === id
                ? <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
                : <Download size={14} />
              }
              {downloading === id ? 'Preparing…' : 'Export CSV'}
            </button>
          </div>
        ))}
      </div>

      {/* Occupancy Chart */}
      {stats?.monthlyRevenue && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Monthly Revenue Trend</h2>
          <div className="flex items-end gap-2" style={{ height: '120px' }}>
            {stats.monthlyRevenue.map((d: any, i: number) => {
              const max = Math.max(...stats.monthlyRevenue.map((x: any) => x.revenue), 1)
              const h   = Math.max((d.revenue / max) * 90, d.revenue > 0 ? 6 : 0)
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                  <p className="text-[10px] text-gray-400">{d.revenue > 0 ? `₹${Math.round(d.revenue / 1000)}k` : ''}</p>
                  <div className="w-full flex items-end" style={{ height: '90px' }}>
                    <div className="w-full bg-primary rounded-t transition-all" style={{ height: `${h}px` }} />
                  </div>
                  <p className="text-[10px] text-gray-500">{d.month}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
