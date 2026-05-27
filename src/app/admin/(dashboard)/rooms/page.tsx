'use client'

import { useEffect, useState } from 'react'
import { Plus, Pencil, ToggleLeft, ToggleRight, Trash2, BedDouble, RefreshCw, X, Save } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

const defaultForm = {
  room_number: '', name: '', category_id: '', description: '',
  floor: 1, max_adults: 2, max_children: 1,
  price_per_night: 2500, is_active: true, amenities: [] as string[],
}

type Room = typeof defaultForm & { id: string; room_categories?: { name: string } }

const AMENITY_OPTIONS = [
  'AC', 'Wi-Fi', 'TV', 'Hot Water', 'Room Service', 'Parking',
  'Breakfast', 'Balcony', 'Mini Bar', 'Safe', 'Iron', 'Bathtub',
]

export default function RoomsPage() {
  const [rooms,      setRooms]      = useState<Room[]>([])
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [loading,    setLoading]    = useState(true)
  const [modalOpen,  setModalOpen]  = useState(false)
  const [editing,    setEditing]    = useState<Room | null>(null)
  const [form,       setForm]       = useState(defaultForm)
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState('')

  async function load() {
    setLoading(true)
    const [roomsRes, catRes] = await Promise.all([
      fetch('/api/admin/rooms'),
      fetch('/api/rooms/categories'),
    ])
    const roomsData = await roomsRes.json()
    const catData   = await catRes.json()
    setRooms(Array.isArray(roomsData) ? roomsData : [])
    setCategories(Array.isArray(catData) ? catData : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  function openAdd() {
    setEditing(null)
    setForm(defaultForm)
    setError('')
    setModalOpen(true)
  }

  function openEdit(room: Room) {
    setEditing(room)
    setForm({
      room_number:     room.room_number,
      name:            room.name,
      category_id:     room.category_id,
      description:     room.description ?? '',
      floor:           room.floor ?? 1,
      max_adults:      room.max_adults,
      max_children:    room.max_children,
      price_per_night: room.price_per_night,
      is_active:       room.is_active,
      amenities:       room.amenities ?? [],
    })
    setError('')
    setModalOpen(true)
  }

  async function save() {
    setSaving(true)
    setError('')
    try {
      const url    = editing ? `/api/admin/rooms/${editing.id}` : '/api/admin/rooms'
      const method = editing ? 'PATCH' : 'POST'
      const res    = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (!res.ok) { const d = await res.json(); setError(d.error?.message ?? 'Failed to save'); return }
      setModalOpen(false)
      load()
    } catch { setError('Network error') } finally { setSaving(false) }
  }

  async function toggleActive(room: Room) {
    await fetch(`/api/admin/rooms/${room.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !room.is_active }),
    })
    load()
  }

  async function deleteRoom(room: Room) {
    if (!confirm(`Deactivate room ${room.room_number}?`)) return
    await fetch(`/api/admin/rooms/${room.id}`, { method: 'DELETE' })
    load()
  }

  function toggleAmenity(a: string) {
    setForm(f => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a],
    }))
  }

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Room Management</h1>
          <p className="text-sm text-gray-400 mt-0.5">{rooms.length} rooms total</p>
        </div>
        <div className="flex gap-2">
          <button onClick={load} className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg">
            <RefreshCw size={15} />
          </button>
          <button onClick={openAdd} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary-dark transition-colors">
            <Plus size={15} /> Add Room
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider bg-gray-50">
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3 hidden md:table-cell">Capacity</th>
                  <th className="px-5 py-3">Price/Night</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rooms.map(room => (
                  <tr key={room.id} className="hover:bg-gray-50/50">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <BedDouble size={14} className="text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{room.room_number}</p>
                          <p className="text-xs text-gray-400">{room.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-gray-600">{room.room_categories?.name ?? '—'}</td>
                    <td className="px-5 py-3.5 text-gray-500 hidden md:table-cell">
                      {room.max_adults}A + {room.max_children}C
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-gray-700">{formatCurrency(room.price_per_night)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${room.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {room.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(room)} title="Edit"
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => toggleActive(room)} title={room.is_active ? 'Deactivate' : 'Activate'}
                          className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors">
                          {room.is_active ? <ToggleRight size={13} /> : <ToggleLeft size={13} />}
                        </button>
                        <button onClick={() => deleteRoom(room)} title="Delete"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {rooms.length === 0 && (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-400">No rooms added yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">{editing ? 'Edit Room' : 'Add New Room'}</h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label-sm">Room Number *</label>
                  <input value={form.room_number} onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))}
                    className="input-admin" placeholder="101" />
                </div>
                <div>
                  <label className="label-sm">Floor</label>
                  <input type="number" value={form.floor} onChange={e => setForm(f => ({ ...f, floor: +e.target.value }))}
                    className="input-admin" />
                </div>
              </div>

              <div>
                <label className="label-sm">Room Name *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="input-admin" placeholder="Deluxe King Room" />
              </div>

              <div>
                <label className="label-sm">Category *</label>
                <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                  className="input-admin">
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="label-sm">Description</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  className="input-admin" rows={2} placeholder="Brief room description" />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label-sm">Max Adults</label>
                  <input type="number" min={1} max={10} value={form.max_adults}
                    onChange={e => setForm(f => ({ ...f, max_adults: +e.target.value }))} className="input-admin" />
                </div>
                <div>
                  <label className="label-sm">Max Children</label>
                  <input type="number" min={0} max={10} value={form.max_children}
                    onChange={e => setForm(f => ({ ...f, max_children: +e.target.value }))} className="input-admin" />
                </div>
                <div>
                  <label className="label-sm">Price/Night (₹)</label>
                  <input type="number" min={0} value={form.price_per_night}
                    onChange={e => setForm(f => ({ ...f, price_per_night: +e.target.value }))} className="input-admin" />
                </div>
              </div>

              <div>
                <label className="label-sm">Amenities</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {AMENITY_OPTIONS.map(a => (
                    <button key={a} type="button" onClick={() => toggleAmenity(a)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                        form.amenities.includes(a)
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                      }`}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="label-sm mb-0">Active</label>
                <button type="button" onClick={() => setForm(f => ({ ...f, is_active: !f.is_active }))}
                  className={`relative inline-flex w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.is_active ? 'translate-x-5' : ''}`} />
                </button>
              </div>

              {error && <p className="text-red-500 text-xs">{error}</p>}
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100">
              <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                Cancel
              </button>
              <button onClick={save} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-60">
                {saving ? <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={13} />}
                {editing ? 'Save Changes' : 'Create Room'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .label-sm { display: block; font-size: 0.7rem; font-weight: 600; color: #6B7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.375rem; }
        .input-admin { width: 100%; padding: 0.5rem 0.75rem; border: 1px solid #E5E7EB; border-radius: 0.5rem; font-size: 0.875rem; outline: none; transition: border-color 0.15s; }
        .input-admin:focus { border-color: #800020; box-shadow: 0 0 0 3px rgba(128,0,32,0.08); }
      `}</style>
    </div>
  )
}
