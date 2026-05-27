import Link from 'next/link'
import { MapPin, Phone, Mail, Instagram, Facebook, Twitter, Youtube, ArrowRight } from 'lucide-react'

const QUICK_LINKS = [
  { href: '/',          label: 'Home' },
  { href: '/rooms',     label: 'Rooms & Suites' },
  { href: '/booking',   label: 'Book a Room' },
  { href: '/about',     label: 'About Us' },
  { href: '/gallery',   label: 'Gallery' },
  { href: '/policies',  label: 'Policies' },
  { href: '/contact',   label: 'Contact Us' },
]

const ROOM_LINKS = [
  { href: '/rooms?type=standard',   label: 'Standard Room — ₹2,500/night' },
  { href: '/rooms?type=deluxe',     label: 'Deluxe Room — ₹4,000/night' },
  { href: '/rooms?type=suite',      label: 'Executive Suite — ₹6,500/night' },
  { href: '/rooms?type=family',     label: 'Family Room — Coming Soon' },
]

const SOCIALS = [
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Facebook,  href: '#', label: 'Facebook' },
  { icon: Twitter,   href: '#', label: 'Twitter' },
  { icon: Youtube,   href: '#', label: 'YouTube' },
]

export default function Footer() {
  return (
    <footer className="bg-gradient-luxury text-white relative overflow-hidden">

      {/* Gold top border */}
      <div className="h-1 bg-gradient-gold w-full" />

      {/* Decorative pattern */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A84C' fill-rule='evenodd'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 md:px-8 pt-14 pb-8">

        {/* ── Main Grid ─────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

          {/* Column 1: Brand */}
          <div className="lg:col-span-1">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center shadow-gold">
                <span className="font-serif text-white font-bold text-2xl leading-none">A</span>
              </div>
              <div>
                <p className="font-serif font-bold text-xl text-white leading-tight">AABHA BHU</p>
                <p className="text-gold text-[10px] tracking-[0.25em] uppercase">Guest House</p>
              </div>
            </Link>

            <p className="text-white/55 text-sm leading-7 mb-6">
              A premium guest house nestled within the prestigious Banaras Hindu University campus — where academic excellence meets gracious hospitality.
            </p>

            {/* Socials */}
            <div className="flex gap-3">
              {SOCIALS.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-white/20 hover:border-gold hover:bg-gold/15 flex items-center justify-center text-white/60 hover:text-gold transition-all duration-200"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="font-serif text-base font-bold text-white mb-5 flex items-center gap-2">
              <span className="w-6 h-px bg-gold" />
              Quick Links
            </h3>
            <ul className="flex flex-col gap-2.5">
              {QUICK_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-2 text-white/55 hover:text-gold text-sm transition-colors duration-200 group"
                  >
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Accommodations */}
          <div>
            <h3 className="font-serif text-base font-bold text-white mb-5 flex items-center gap-2">
              <span className="w-6 h-px bg-gold" />
              Accommodations
            </h3>
            <ul className="flex flex-col gap-2.5">
              {ROOM_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex items-center gap-2 text-white/55 hover:text-gold text-sm transition-colors duration-200 group"
                  >
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 -translate-x-1 group-hover:translate-x-0 transition-all duration-200" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Booking CTA */}
            <Link
              href="/booking"
              className="btn-shimmer mt-6 inline-flex items-center gap-2 bg-gold hover:bg-gold-dark text-white px-6 py-3 rounded-lg text-sm font-semibold tracking-wider shadow-gold transition-all hover:-translate-y-0.5"
            >
              Book Now
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="font-serif text-base font-bold text-white mb-5 flex items-center gap-2">
              <span className="w-6 h-px bg-gold" />
              Contact Us
            </h3>
            <ul className="flex flex-col gap-4">
              <li className="flex gap-3">
                <MapPin size={15} className="text-gold flex-shrink-0 mt-0.5" />
                <p className="text-white/55 text-sm leading-relaxed">
                  AABHA Guest House, BHU Campus<br />
                  Varanasi, UP — 221005, India
                </p>
              </li>
              <li>
                <a href="tel:+919876543210" className="flex gap-3 text-white/55 hover:text-gold text-sm transition-colors group">
                  <Phone size={15} className="text-gold flex-shrink-0 mt-0.5" />
                  +91 98765 43210
                </a>
              </li>
              <li>
                <a href="mailto:guesthouse@bhu.ac.in" className="flex gap-3 text-white/55 hover:text-gold text-sm transition-colors group">
                  <Mail size={15} className="text-gold flex-shrink-0 mt-0.5" />
                  guesthouse@bhu.ac.in
                </a>
              </li>
            </ul>

            {/* Hours */}
            <div className="mt-5 p-4 rounded-lg border border-white/10 bg-white/5">
              <p className="text-gold text-xs font-semibold tracking-wider uppercase mb-2">Reception Hours</p>
              <p className="text-white/60 text-xs leading-relaxed">
                Front Desk: Open 24 × 7<br />
                Check-in: From 12:00 PM<br />
                Check-out: Until 11:00 AM
              </p>
            </div>
          </div>
        </div>

        {/* ── Divider ───────────────────────────────── */}
        <div className="h-px bg-white/10 mb-6" />

        {/* ── Bottom Bar ────────────────────────────── */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-white/40 text-xs">
          <p>
            © {new Date().getFullYear()} AABHA BHU Guest House. All rights reserved.
            &nbsp;·&nbsp; Banaras Hindu University, Varanasi.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/policies" className="hover:text-gold transition-colors">Privacy Policy</Link>
            <Link href="/policies" className="hover:text-gold transition-colors">Terms of Use</Link>
            <Link href="/policies" className="hover:text-gold transition-colors">Cancellation Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
