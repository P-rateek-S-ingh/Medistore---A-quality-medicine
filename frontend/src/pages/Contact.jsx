import React, { useState } from 'react'
import { createContact } from '../api'
import './Contact.css'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await createContact(form)
      setSent(true)
      setForm({ name: '', email: '', phone: '', message: '' })
    } catch {
      alert('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="contact-page">
      <div className="container">
        <h1 className="page-title">Contact Us</h1>
        <p className="page-subtitle">Have a question or need help finding a medicine? We're here for you.</p>

        <div className="contact-layout">
          {/* Info */}
          <div className="contact-info">
            <div className="info-card card">
              <h3>Visit Us</h3>
              {[
                { icon: '📍', label: 'Address', val: '123 Medical Street, City - 400001' },
                { icon: '📞', label: 'Phone', val: '+91 98765 43210' },
                { icon: '✉️', label: 'Email', val: 'info@medistore.com' },
                { icon: '🕐', label: 'Hours', val: 'Mon–Sat: 8:00am – 9:00pm\nSunday: 9:00am – 6:00pm' },
              ].map(item => (
                <div key={item.label} className="info-row">
                  <span className="info-icon">{item.icon}</span>
                  <div>
                    <div className="info-label">{item.label}</div>
                    <div className="info-val">{item.val}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="contact-form-wrap">
            {sent ? (
              <div className="card sent-card">
                <span>✅</span>
                <h3>Message Sent!</h3>
                <p>We'll get back to you shortly.</p>
                <button className="btn btn-outline" onClick={() => setSent(false)}>Send Another</button>
              </div>
            ) : (
              <form className="card contact-form" onSubmit={handleSubmit}>
                <h3>Send a Message</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Name *</label>
                    <input name="name" value={form.name} onChange={handleChange} required placeholder="Your name" />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 ..." />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com" />
                </div>
                <div className="form-group">
                  <label>Message *</label>
                  <textarea name="message" value={form.message} onChange={handleChange} required rows={5} placeholder="How can we help you?" />
                </div>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Sending...' : '📨 Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
