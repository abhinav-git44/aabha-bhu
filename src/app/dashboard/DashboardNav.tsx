'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, User } from 'lucide-react'

const TABS = [
  { href: '/dashboard',         label: 'My Bookings', icon: CalendarDays, exact: true  },
  { href: '/dashboard/profile', label: 'Profile',     icon: User,         exact: false },
]

export default function DashboardNav() {
  const pathname = usePathname()

  return (
    <div className="bg-white border-b border-gray-100 shadow-sm sticky top-16 lg:top-20 z-30">
      <div className="max-w-5xl mx-auto px-4 md:px-6">
        <div className="flex gap-0">
          {TABS.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-all duration-200 ${
                  active
                    ? 'border-primary text-primary'
                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-200'
                }`}
              >
                <Icon size={15} />
                {label}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
