import type { Metadata } from 'next'
import Navbar            from '@/components/layout/Navbar'
import Footer            from '@/components/layout/Footer'
import HeroSection       from '@/components/home/HeroSection'
import SearchSection     from '@/components/home/SearchSection'
import FeaturedRooms     from '@/components/home/FeaturedRooms'
import AboutSection      from '@/components/home/AboutSection'
import FacilitiesSection from '@/components/home/FacilitiesSection'
import GallerySection    from '@/components/home/GallerySection'
import TestimonialsSection from '@/components/home/TestimonialsSection'
import ContactSection    from '@/components/home/ContactSection'

export const metadata: Metadata = {
  title: 'AABHA BHU — Luxury Guest House | Banaras Hindu University, Varanasi',
  description:
    'Experience premium accommodation at AABHA BHU Guest House inside BHU campus, Varanasi. Book Standard, Deluxe rooms or Executive Suites online with instant confirmation.',
  alternates: { canonical: 'https://aabhabhuguesthouse.in/' },
}

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        {/* 1. Full-screen hero with slideshow */}
        <HeroSection />

        {/* 2. Floating availability search widget */}
        <SearchSection />

        {/* 3. Featured room cards */}
        <FeaturedRooms />

        {/* 4. About the guest house */}
        <AboutSection />

        {/* 5. Facilities / amenities grid */}
        <FacilitiesSection />

        {/* 6. Photo gallery preview */}
        <GallerySection />

        {/* 7. Guest testimonials carousel */}
        <TestimonialsSection />

        {/* 8. Contact info + quick form */}
        <ContactSection />
      </main>

      <Footer />
    </>
  )
}
