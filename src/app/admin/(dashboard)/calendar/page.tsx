'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const STATUS_DOT: Record<string, string> = {
  pending:     'bg-amber-400',
  confirmed:   'bg-blue-500',
  checked_in:  'bg-green-500',
  checked_out: 'bg-gray-400',
  cancelled:   'bg-red-400',
}

const STATUS_BAR: Record<string, string> = {
  pending:     'bg-amber-100 text-amber-800 border-l-amber-400',
  confirmed:   'bg-blue-50 text-blue-800 border-l-blue-500',
  checked_in:  'bg-green-50 text-green-800 border-l-green-500',
  checked_out: 'bg-gray-50 text-gray-600 border-l-gray-400',
  cancelled:   'bg-red-50 text-red-700 border-l-red-400',
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS   = ['January','February','March','April','May','June','July','August','September','October','November','December']

export default function CalendarPage() {
  const now = new Date()
  const [year,     setYear]     = useState(now.getFullYear())
  const [month,    setMonth]    = useState(now.getMonth())
  const [bookings, setBookings] = useState<any[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    setLoading(true)
    const startDate = new Date(year, month, 1).toISOString().split('T')[0]
    const endDate   = new Date(year, month + 1, 0).toISOString().split('T')[0]
    fetch(`/api/admin/bookings?start=${startDate}&end=${endDate}&page=1`)
      .then(r => r.json())
      .then(d => setBookings(d.data ?? []))
      .finally(() => setLoading(false))
  }, [year, month])

  function prev() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function next() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const firstDay   = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(firstDay).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]

  function bookingsForDay(day: number) {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return bookings.filter(b => b.check_in <= date && b.check_out > date && b.status !== 'cancelled')
  }

  const todayStr = now.toISOString().split('T')[0]
  const selectedBookings = selected
    ? bookings.filter(b => b.check_in <= selected && b.check_out > selected && b.status !== 'cancelled')
    : []

  return (
    <div className="max-w-7xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">Booking Calendar</h1>
        {/* Legend */}
        <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500">
          {Object.entries(STATUS_DOT).slice(0, 4).map(([s, cls]) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${cls}`} />
              <span className="capitalize">{s.replace('_', ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Month navigation */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <button onClick={prev} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft size={16} />
          </button>
          <h2 className="font-semibold text-gray-800">{MONTHS[month]} {year}</h2>
          <button onClick={next} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 border-b border-gray-100">
          {WEEKDAYS.map(d => (
            <div key={d} className="text-center py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="grid grid-cols-7 divide-x divide-y divide-gray-100">
            {cells.map((day, i) => {
              if (!day) return <div key={i} className="bg-gray-50/50 min-h-[90px]" />
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              const dayBookings = bookingsForDay(day)
              const isToday     = dateStr === todayStr
              const isSelected  = dateStr === selected
              return (
                <div
                  key={i}
                  onClick={() => setSelected(isSelected ? null : dateStr)}
                  className={`min-h-[90px] p-1.5 cursor-pointer transition-colors ${
                    isSelected ? 'bg-primary/5' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-semibold mb-1 ${
                    isToday ? 'bg-primary text-white' : 'text-gray-700'
                  }`}>
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {dayBookings.slice(0, 2).map(b => (
                      <div key={b.id} className={`flex items-center gap-1 px-1 py-0.5 rounded text-[10px] font-medium border-l-2 ${STATUS_BAR[b.status]} truncate`}>
                        <span className="truncate">{b.rooms?.room_number}</span>
                      </div>
                    ))}
                    {dayBookings.length > 2 && (
                      <p className="text-[10px] text-gray-400 pl-1">+{dayBookings.length - 2} more</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Selected day bookings */}
      {selected && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Bookings on {new Date(selected + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </h3>
          {selectedBookings.length === 0 ? (
            <p className="text-sm text-gray-400">No active bookings on this date.</p>
          ) : (
            <div className="space-y-2">
              {selectedBookings.map(b => (
                <Link key={b.id} href={`/admin/bookings/${b.id}`}
                  className="flex items-center justify-between p-3 border border-gray-100 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${STATUS_DOT[b.status]}`} />
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{b.booking_ref}</p>
                      <p className="text-xs text-gray-400">{b.profiles?.full_name} · Room {b.rooms?.room_number}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-gray-600 capitalize">{b.status.replace('_', ' ')}</p>
                    <p className="text-xs text-gray-400">Out: {b.check_out}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
