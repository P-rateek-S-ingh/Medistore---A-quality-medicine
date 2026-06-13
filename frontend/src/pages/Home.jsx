import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMedicines, getCategories } from '../api'
import MedicineCard from '../components/MedicineCard'
import './Home.css'

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])

  useEffect(() => {
    getMedicines({ available: 'true' }).then(r => setFeatured(r.data.results || r.data)).catch(() => {})
    getCategories().then(r => setCategories(r.data.results || r.data)).catch(() => {})
  }, [])

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <div className="hero-eyebrow">Your trusted pharmacy 💊</div>
            <h1>Quality Medicines,<br /><span>Delivered to You</span></h1>
            <p>Browse our wide range of medicines and healthcare products. Order online, pay cash on delivery.</p>
            <div className="hero-cta">
              <Link to="/medicines" className="btn btn-primary">Browse Medicines</Link>
              <Link to="/contact" className="btn btn-outline">Contact Us</Link>
            </div>
          </div>
          <div className="hero-illustration">
            <div className="hero-blob">
              <span>⚕</span>
            </div>
          </div>
        </div>

        {/* Admin login pill — subtle, top-right corner */}
        <Link to="/admin-login" className="admin-login-pill">
          🔐 Admin Login
        </Link>
      </section>

      {/* Trust badges */}
      <section className="trust-bar">
        <div className="container trust-inner">
          {[
            { icon: '🚚', label: 'Home Delivery' },
            { icon: '💵', label: 'Cash on Delivery' },
            { icon: '✅', label: 'Genuine Medicines' },
            { icon: '📞', label: '24/7 Support' },
          ].map(b => (
            <div key={b.label} className="trust-item">
              <span>{b.icon}</span>
              <span>{b.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">Shop by Category</h2>
            <div className="category-grid">
              {categories.map(cat => (
                <Link key={cat.id} to={`/medicines?category=${cat.id}`} className="category-card card">
                  <span className="cat-icon">💊</span>
                  <span className="cat-name">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Medicines */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Available Medicines</h2>
            <Link to="/medicines" className="btn btn-outline">View All →</Link>
          </div>
          <div className="medicine-grid">
            {featured.slice(0, 8).map(med => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
          {featured.length === 0 && (
            <p className="empty-hint">No medicines yet. Check back soon!</p>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <div className="navbar-logo" style={{ marginBottom: 8 }}>
              <span>⚕</span> <strong>MediStore</strong>
            </div>
            <p>Your trusted local pharmacy.</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/medicines">Medicines</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <p>📍 123 Medical Street</p>
            <p>📞 +91 98765 43210</p>
            <p>🕐 Mon–Sat: 8am–9pm</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2025 MediStore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
