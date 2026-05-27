import type { Metadata } from 'next'
import { Suspense }      from 'react'
import Navbar            from '@/components/layout/Navbar'
import Footer            from '@/components/layout/Footer'
import BookingFlow       from '@/components/booking/BookingFlow'
import { Shield, Phone } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Book Your Stay — AABHA BHU Guest House',
  description: 'Book a room at AABHA BHU Guest House, Banaras Hindu University. Instant confirmation, secure payment via Razorpay.',
}

function BookingShell() {
  return (
    <div className="min-h-screen bg-cream">
      <Navbar />

      {/* Hero banner */}
      <div className="bg-gradient-luxury pt-28 pb-10 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gold text-xs font-bold tracking-[0.35em] uppercase mb-3">
            Reserve Your Room
          </p>
          <h1 className="heading-serif text-4xl text-white font-bold">
            Book Your Stay at AABHA BHU
          </h1>
          <p className="text-white/60 text-sm mt-3 leading-relaxed">
            4 simple steps · Instant confirmation · Secure payment
          </p>
        </div>
      </div>

      {/* Gold accent bar */}
      <div className="h-1 bg-gradient-gold" />

      {/* Main content */}
      <main className="max-w-3xl mx-auto px-4 md:px-6 py-12">
        {/* Trust bar */}
        <div className="flex flex-wrap justify-center gap-4 mb-10">
          {[
            '✓ Free cancellation up to 24h',
            '✓ Instant email confirmation',
            '✓ Secured by Razorpay',
            '✓ BHU campus access',
          ].map((t) => (
            <span key={t} className="text-xs text-gray-500 bg-white border border-gray-100 px-3 py-1.5 rounded-full shadow-sm">
              {t}
            </span>
          ))}
        </div>

        {/* Booking flow — wrapped in Suspense for useSearchParams */}
        <Suspense fallback={
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        }>
          <BookingFlow />
        </Suspense>

        {/* Help bar */}
        <div className="mt-10 flex items-center justify-center gap-3 text-sm text-gray-500">
          <Phone size={14} className="text-gold" />
          <span>Need help?</span>
          <a href="tel:+919876543210" className="text-primary hover:text-gold font-medium transition-colors">
            +91 98765 43210
          </a>
          <span>·</span>
          <a href="mailto:guesthouse@bhu.ac.in" className="text-primary hover:text-gold font-medium transition-colors">
            guesthouse@bhu.ac.in
          </a>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default BookingShell
