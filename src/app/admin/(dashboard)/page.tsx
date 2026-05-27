'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  TrendingUp, BedDouble, Clock, LogIn, LogOut,
  IndianRupee, CalendarCheck, ArrowRight, RefreshCw,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

const STATUS_COLORS: Record<string, string> = {
  pending:     'bg-amber-100 text-amber-700',
  confirmed:   'bg-blue-100 text-blue-700',
  checked_in:  'bg-green-100 text-green-700',
  checked_out: 'bg-gray-100 text-gray-600',
  cancelled:   'bg-red-100 text-red-700',
}

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
      </div>
    </div>
  )
}

function BarChart({ data }: { data: { month: string; revenue: number }[] }) {
  const max = Math.max(...data.map(d => d.revenue), 1)
  return (
    <div className="flex items-end gap-2 h-36 px-2">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
          <p className="text-xs text-gray-500 font-medium">
            {d.revenue > 0 ? `₹${Math.round(d.revenue / 1000)}k` : ''}
          </p>
          <div className="w-full flex items-end" style={{ height: '80px' }}>
            <div
              className="w-full bg-primary/80 hover:bg-primary rounded-t transition-all cursor-default"
              style={{ height: `${Math.max((d.revenue / max) * 80, d.revenue > 0 ? 4 : 0)}px` }}
            />
          </div>
          <p className="text-xs text-gray-400">{d.month}</p>
        </div>
      ))}
    </div>
  )
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1
  let cumulative = 0
  const cx = 60, cy = 60, r = 45, stroke = 18
  const circumference = 2 * Math.PI * r

  return (
    <div className="flex items-center gap-5">
      <svg width="120" height="120" viewBox="0 0 120 120">
        {segments.map((seg, i) => {
          const pct   = seg.value / total
          const dash  = pct * circumference
          const gap   = circumference - dash
          const offset = circumference - cumulative * circumference
          cumulative += pct
          return (
            <circle
              key={i}
              cx={cx} cy={cy} r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={offset}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          )
        })}
        <text x={cx} y={cy - 5} textAnchor="middle" className="text-xs" fill="#374151" fontSize="18" fontWeight="700">{total}</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="#9CA3AF" fontSize="9">bookings</text>
      </svg>
      <div className="space-y-2">
        {segments.map((seg, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: seg.color }} />
            <span className="text-xs text-gray-500 capitalize">{seg.label}</span>
            <span className="text-xs font-semibold text-gray-700 ml-auto pl-2">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState<any>(null)
  const [loading, setLoading] = useState(true)

  async function load() {
    setLoading(true)
    try {
      const res  = await fetch('/api/admin/stats')
      const data = await res.json()
      setStats(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-7 h-7 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    )
  }

  const donutSegments = [
    { label: 'Pending',    value: stats.statusCounts.pending,    color: '#F59E0B' },
    { label: 'Confirmed',  value: stats.statusCounts.confirmed,  color: '#3B82F6' },
    { label: 'Checked In', value: stats.statusCounts.checked_in, color: '#10B981' },
    { label: 'Cancelled',  value: stats.statusCounts.cancelled,  color: '#EF4444' },
  ]

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 text-xs text-gray-500 hover:text-primary border border-gray-200 rounded-lg px-3 py-2 transition-colors">
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="col-span-2 lg:col-span-1">
          <StatCard icon={IndianRupee} label="Total Revenue" value={formatCurrency(stats.totalRevenue)} color="bg-green-50 text-green-600" />
        </div>
        <StatCard icon={CalendarCheck} label="Total Bookings" value={stats.totalBookings} color="bg-blue-50 text-blue-600" />
        <StatCard icon={Clock} label="Pending" value={stats.pendingBookings} sub="Awaiting approval" color="bg-amber-50 text-amber-600" />
        <StatCard icon={LogIn} label="Today Check-in" value={stats.todayCheckIns} color="bg-purple-50 text-purple-600" />
        <StatCard icon={LogOut} label="Today Check-out" value={stats.todayCheckOuts} color="bg-rose-50 text-rose-600" />
        <StatCard icon={BedDouble} label="Occupancy" value={`${stats.occupancyRate}%`} sub="Today" color="bg-primary/10 text-primary" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-sm font-semibold text-gray-700">Revenue — Last 6 Months</h2>
            <TrendingUp size={16} className="text-green-500" />
          </div>
          <BarChart data={stats.monthlyRevenue} />
        </div>

        {/* Booking Status */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-700 mb-5">Booking Status</h2>
          <DonutChart segments={donutSegments} />
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Recent Bookings</h2>
          <Link href="/admin/bookings" className="text-xs text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight size={12} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                <th className="px-5 py-3">Booking Ref</th>
                <th className="px-5 py-3">Guest</th>
                <th className="px-5 py-3 hidden md:table-cell">Room</th>
                <th className="px-5 py-3 hidden lg:table-cell">Check-in</th>
                <th className="px-5 py-3 hidden lg:table-cell">Check-out</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {stats.recentBookings.map((b: any) => (
                <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-mono text-xs text-gray-600">{b.booking_ref}</td>
                  <td className="px-5 py-3 font-medium text-gray-800 max-w-[120px] truncate">
                    {b.profiles?.full_name || '—'}
                  </td>
                  <td className="px-5 py-3 text-gray-500 hidden md:table-cell">
                    {b.rooms?.room_number} {b.rooms?.name}
                  </td>
                  <td className="px-5 py-3 text-gray-500 hidden lg:table-cell">{formatDate(b.check_in)}</td>
                  <td className="px-5 py-3 text-gray-500 hidden lg:table-cell">{formatDate(b.check_out)}</td>
                  <td className="px-5 py-3 font-semibold text-gray-700">{formatCurrency(b.total_amount)}</td>
                  <td className="px-5 py-3">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[b.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
              {stats.recentBookings.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-8 text-center text-gray-400 text-sm">No bookings yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
