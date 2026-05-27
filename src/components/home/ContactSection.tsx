'use client'

import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react'
import { useScrollAnimation } from '@/hooks/useScrollAnimation'

const INFO_ITEMS = [
  {
    icon: MapPin,
    title: 'Our Location',
    lines: ['AABHA Guest House, BHU Campus', 'Banaras Hindu University', 'Varanasi, Uttar Pradesh — 221005'],
  },
  {
    icon: Phone,
    title: 'Phone & WhatsApp',
    lines: ['+91 98765 43210', '+91 94153 00000', 'WhatsApp: +91 98765 43210'],
  },
  {
    icon: Mail,
    title: 'Email Us',
    lines: ['guesthouse@bhu.ac.in', 'bookings@aabhabhuguesthouse.in'],
  },
  {
    icon: Clock,
    title: 'Reception Hours',
    lines: ['Front Desk: Open 24 × 7', 'Check-in: From 12:00 PM', 'Check-out: Until 11:00 AM'],
  },
]

export default function ContactSection() {
  const { ref: leftRef,  isVisible: leftVisible  } = useScrollAnimation()
  const { ref: rightRef, isVisible: rightVisible } = useScrollAnimation()

  const [form,    setForm]    = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [sent,    setSent]    = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200))
    setSent(true)
    setLoading(false)
  }

  return (
    <section className="section-pad px-4 md:px-6 bg-cream">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-gold text-xs font-bold tracking-[0.35em] uppercase">Get In Touch</span>
          <h2 className="heading-serif text-4xl md:text-5xl text-primary mt-3 mb-4">
            Contact <em className="not-italic gradient-text-gold">AABHA BHU</em>
          </h2>
          <div className="luxury-divider max-w-[220px] mx-auto">
            <span className="text-gold text-lg">✦</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">

          {/* ── Left: Info + Map ─────────────────────── */}
          <div
            ref={leftRef}
            className={`anim-slide-right ${leftVisible ? 'visible' : ''} lg:col-span-2 flex flex-col gap-6`}
          >
            {/* Info cards */}
            {INFO_ITEMS.map(({ icon: Icon, title, lines }) => (
              <div key={title} className="flex gap-4 p-5 bg-white rounded-xl shadow-card border border-gray-50 group hover:border-gold/30 hover:shadow-gold transition-all duration-300">
                <div className="w-11 h-11 rounded-full bg-primary/8 group-hover:bg-gold/15 flex items-center justify-center flex-shrink-0 transition-colors">
                  <Icon size={18} className="text-primary group-hover:text-gold transition-colors" />
                </div>
                <div>
                  <p className="font-semibold text-gray-800 text-sm mb-1">{title}</p>
                  {lines.map((l, i) => (
                    <p key={i} className="text-gray-500 text-xs leading-relaxed">{l}</p>
                  ))}
                </div>
              </div>
            ))}

            {/* Google Maps embed */}
            <div className="rounded-xl overflow-hidden shadow-card border border-gray-100 flex-1 min-h-[200px]">
              <iframe
                title="BHU Campus Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3606.7!2d82.9990!3d25.2677!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398e2db76febcf4d%3A0x68961b47b5da1948!2sBanaras%20Hindu%20University!5e0!3m2!1sen!2sin!4v1234567890"
                width="100%"
                height="220"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* ── Right: Contact Form ──────────────────── */}
          <div
            ref={rightRef}
            className={`anim-slide-left ${rightVisible ? 'visible' : ''} lg:col-span-3`}
          >
            <div className="bg-white rounded-2xl shadow-card border border-gray-50 p-7 md:p-9 h-full">
              {sent ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-10 gap-4">
                  <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
                    <CheckCircle2 size={32} className="text-green-500" />
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-primary">Message Sent!</h3>
                  <p className="text-gray-500 text-sm max-w-sm leading-relaxed">
                    Thank you for reaching out. Our team will get back to you within 4 business hours.
                  </p>
                  <button
                    onClick={() => { setSent(false); setForm({ name: '', email: '', phone: '', subject: '', message: '' }) }}
                    className="mt-2 text-primary text-sm font-medium hover:text-gold transition-colors underline underline-offset-2"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-serif text-2xl font-bold text-primary mb-1">Send Us a Message</h3>
                  <p className="text-gray-400 text-sm mb-7">We respond to all queries within 4 hours during working hours.</p>

                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Full Name *</label>
                        <input
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          required
                          placeholder="Your full name"
                          className="input-luxury text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Email *</label>
                        <input
                          name="email"
                          type="email"
                          value={form.email}
                          onChange={handleChange}
                          required
                          placeholder="your@email.com"
                          className="input-luxury text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Phone</label>
                        <input
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          placeholder="+91 XXXXX XXXXX"
                          className="input-luxury text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Subject *</label>
                        <select
                          name="subject"
                          value={form.subject}
                          onChange={handleChange}
                          required
                          className="input-luxury text-sm"
                        >
                          <option value="">Select a subject</option>
                          <option>Room Availability</option>
                          <option>Booking Enquiry</option>
                          <option>Group Booking</option>
                          <option>Cancellation</option>
                          <option>Feedback / Complaint</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Message *</label>
                      <textarea
                        name="message"
                        value={form.message}
                        onChange={handleChange}
                        required
                        rows={5}
                        placeholder="Write your message here..."
                        className="input-luxury text-sm resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-shimmer flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white py-4 rounded-lg font-semibold text-sm tracking-[0.15em] uppercase shadow-luxury hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:translate-y-0 mt-1"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send size={15} />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
