import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <p className="text-gold text-sm font-bold tracking-[0.3em] uppercase mb-4">404 — Page Not Found</p>
        <h1 className="heading-serif text-6xl font-bold text-primary mb-4">Oops!</h1>
        <p className="text-gray-500 mb-8 leading-relaxed">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-all shadow-luxury hover:-translate-y-0.5"
        >
          Back to Home
        </Link>
      </div>
    </div>
  )
}
