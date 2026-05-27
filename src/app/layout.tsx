import type { Metadata } from 'next'
import { Playfair_Display, Inter } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
  style: ['normal', 'italic'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'AABHA BHU — Luxury Guest House | Banaras Hindu University',
    template: '%s | AABHA BHU Guest House',
  },
  description:
    'Experience premium accommodation at AABHA BHU Guest House, nestled in the prestigious Banaras Hindu University campus, Varanasi. Book comfortable rooms with modern amenities and impeccable service.',
  keywords: [
    'BHU guest house',
    'Varanasi accommodation',
    'Banaras Hindu University hotel',
    'AABHA BHU',
    'BHU Varanasi rooms',
    'university guest house India',
  ],
  authors: [{ name: 'AABHA BHU Guest House' }],
  creator: 'AABHA BHU',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    title: 'AABHA BHU — Luxury Guest House at Banaras Hindu University',
    description:
      'Premium accommodation at the heart of BHU campus, Varanasi. Book online with instant confirmation.',
    siteName: 'AABHA BHU Guest House',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AABHA BHU Guest House — Varanasi',
    description: 'Luxury stays at Banaras Hindu University campus.',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="font-sans antialiased bg-cream text-[#1C0A0A]">
        {children}
      </body>
    </html>
  )
}
