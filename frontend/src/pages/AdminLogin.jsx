import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginAdmin } from '../api'
import './AdminLogin.css'

export default function AdminLogin() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await loginAdmin({ username: form.username, password: form.password })
      sessionStorage.setItem('medistore_admin', 'true')
      sessionStorage.setItem('medistore_token', res.data.token)
      sessionStorage.setItem('medistore_user', res.data.username)
      sessionStorage.setItem('medistore_superuser', res.data.is_superuser)
      navigate('/admin-dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid username or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span>⚕</span>
          <h1>MediStore</h1>
          <p>Admin Portal</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <h2>Sign In</h2>
          <p className="login-subtitle">Access your store dashboard</p>

          {error && <div className="login-error">{error}</div>}

          <div className="login-field">
            <label>Username</label>
            <div className="input-wrap">
              <span className="input-icon">👤</span>
              <input
                type="text"
                placeholder="Enter username"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                required autoFocus
              />
            </div>
          </div>

          <div className="login-field">
            <label>Password</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                placeholder="Enter password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : '→ Sign In'}
          </button>
        </form>

        <a href="/" className="back-link">← Back to Store</a>
      </div>

      <div className="login-bg">
        <div className="bg-circle c1" />
        <div className="bg-circle c2" />
        <div className="bg-circle c3" />
      </div>
    </div>
  )
}
