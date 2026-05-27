'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, CalendarDays, BedDouble, Users,
  CreditCard, BarChart3, X, Building2, Calendar,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/admin',          label: 'Dashboard',  icon: LayoutDashboard, exact: true },
  { href: '/admin/bookings', label: 'Bookings',   icon: CalendarDays },
  { href: '/admin/rooms',    label: 'Rooms',      icon: BedDouble },
  { href: '/admin/guests',   label: 'Guests',     icon: Users },
  { href: '/admin/calendar', label: 'Calendar',   icon: Calendar },
  { href: '/admin/payments', label: 'Payments',   icon: CreditCard },
  { href: '/admin/reports',  label: 'Reports',    icon: BarChart3 },
]

interface Props {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: Props) {
  const pathname = usePathname()

  return (
    <aside className={cn(
      'fixed inset-y-0 left-0 z-30 w-64 bg-primary flex flex-col transition-transform duration-300 lg:static lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full'
    )}>
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gold flex items-center justify-center flex-shrink-0">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="font-serif font-bold text-white text-sm leading-tight">AABHA BHU</p>
            <p className="text-gold text-[10px] tracking-widest uppercase">Admin Panel</p>
          </div>
        </Link>
        <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white p-1">
          <X size={18} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                active
                  ? 'bg-white/15 text-white'
                  : 'text-white/65 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon size={17} className="flex-shrink-0" />
              {label}
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-gold" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/10">
        <Link href="/" target="_blank" className="text-white/50 hover:text-white/80 text-xs transition-colors">
          ← View Website
        </Link>
      </div>
    </aside>
  )
}
