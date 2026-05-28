'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LogIn, LogOut, Users, RefreshCw, Phone, BedDouble } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function GuestsPage() {
  const [arrivals,    setArrivals]    = useState<any[]>([])
  const [departures,  setDepartures]  = useState<any[]>([])
  const [currentIn,   setCurrentIn]   = useState<any[]>([])
  const [loading,     setLoading]     = useState(true)
  const [actioning,   setActioning]   = useState<string | null>(null)

  async function load() {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]

    const [arrRes, depRes, inRes] = await Promise.all([
      fetch(`/api/admin/bookings?status=confirmed&start=${today}&end=${today}`),
      fetch(`/api/admin/bookings?status=checked_in`),
      fetch(`/api/admin/bookings?status=checked_in`),
    ])

    const arrData = await arrRes.json()
    const depData = await depRes.json()

    // Arrivals: confirmed bookings with check_in = today
    const todayArrivals = (arrData.data ?? []).filter((b: any) => b.check_in === today)

    // Departures: checked_in with check_out = today
    const todayDep = (depData.data ?? []).filter((b: any) => b.check_out === today)

    // Currently checked in
    const allIn = depData.data ?? []

    setArrivals(todayArrivals)
    setDepartures(todayDep)
    setCurrentIn(allIn)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function checkIn(id: string) {
    setActioning(id)
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'admin_update', status: 'checked_in' }),
    })
    setActioning(null)
    load()
  }

  async function checkOut(id: string) {
    setActioning(id)
    await fetch(`/api/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'admin_update', status: 'checked_out' }),
    })
    setActioning(null)
    load()
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  )

  function GuestCard({ booking, action, actionLabel, actionFn, actionColor }: any) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:border-gray-200 transition-colors">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <span className="text-primary font-bold text-sm">
                {(booking.profiles?.full_name || 'G')[0].toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">{booking.profiles?.full_name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <Phone size={10} className="text-gray-400" />
                <p className="text-xs text-gray-400">+91 {booking.profiles?.phone || '—'}</p>
              </div>
              <div className="flex items-center gap-3 mt-1.5">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <BedDouble size={11} className="text-gray-400" />
                  Room {booking.rooms?.room_number}
                </div>
                <Link href={`/admin/bookings/${booking.id}`}
                  className="text-xs text-primary hover:underline font-mono">{booking.booking_ref}
                </Link>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                {formatDate(booking.check_in)} → {formatDate(booking.check_out)} ({booking.total_nights}N)
              </p>
            </div>
          </div>
          <button
            onClick={() => actionFn(booking.id)}
            disabled={actioning === booking.id}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 ${actionColor}`}
          >
            {actioning === booking.id
              ? <div className="w-3 h-3 border border-current/30 border-t-current rounded-full animate-spin" />
              : action === 'in' ? <LogIn size={12} /> : <LogOut size={12} />
            }
            {actionLabel}
          </button>
        </div>
      </div>
    )
  }

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Guest Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">{today}</p>
        </div>
        <button onClick={load} className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Summary Bar */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Today's Arrivals",   count: arrivals.length,   color: 'text-blue-600',  bg: 'bg-blue-50' },
          { label: "Today's Departures", count: departures.length, color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Currently In-House', count: currentIn.length,  color: 'text-green-600', bg: 'bg-green-50' },
        ].map(({ label, count, color, bg }) => (
          <div key={label} className={`${bg} rounded-xl p-4 text-center border border-transparent`}>
            <p className={`text-3xl font-bold ${color}`}>{count}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Arrivals */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <LogIn size={16} className="text-blue-600" />
            <h2 className="font-semibold text-gray-700 text-sm">Today&apos;s Arrivals ({arrivals.length})</h2>
          </div>
          <div className="space-y-3">
            {arrivals.map(b => (
              <GuestCard key={b.id} booking={b} action="in"
                actionLabel="Check In" actionFn={checkIn}
                actionColor="bg-green-500 hover:bg-green-600 text-white" />
            ))}
            {arrivals.length === 0 && (
              <div className="bg-white border border-gray-100 rounded-xl p-6 text-center">
                <Users size={20} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No arrivals today</p>
              </div>
            )}
          </div>
        </section>

        {/* Departures */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <LogOut size={16} className="text-amber-600" />
            <h2 className="font-semibold text-gray-700 text-sm">Today&apos;s Departures ({departures.length})</h2>
          </div>
          <div className="space-y-3">
            {departures.map(b => (
              <GuestCard key={b.id} booking={b} action="out"
                actionLabel="Check Out" actionFn={checkOut}
                actionColor="bg-amber-500 hover:bg-amber-600 text-white" />
            ))}
            {departures.length === 0 && (
              <div className="bg-white border border-gray-100 rounded-xl p-6 text-center">
                <Users size={20} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">No departures today</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Currently In-House */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <BedDouble size={16} className="text-green-600" />
          <h2 className="font-semibold text-gray-700 text-sm">Currently In-House ({currentIn.length})</h2>
        </div>
        {currentIn.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <Users size={24} className="text-gray-300 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No guests currently checked in</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                  <th className="px-5 py-3">Guest</th>
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Check-out</th>
                  <th className="px-5 py-3">Ref</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {currentIn.map(b => (
                  <tr key={b.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3 font-medium text-gray-800">{b.profiles?.full_name}</td>
                    <td className="px-5 py-3 text-gray-600">{b.rooms?.room_number} — {b.rooms?.name}</td>
                    <td className="px-5 py-3 text-gray-500">{formatDate(b.check_out)}</td>
                    <td className="px-5 py-3 font-mono text-xs text-gray-400">
                      <Link href={`/admin/bookings/${b.id}`} className="hover:text-primary">{b.booking_ref}</Link>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        onClick={() => checkOut(b.id)}
                        disabled={actioning === b.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-lg transition-colors disabled:opacity-60">
                        <LogOut size={11} /> Check Out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
