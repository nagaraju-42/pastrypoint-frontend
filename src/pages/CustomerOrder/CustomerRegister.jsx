import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../../api/authService'
import './CustomerAuth.css'

export default function CustomerRegister() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.fullName.trim())  return setError('Full name is required.')
    if (!form.username.trim())  return setError('Username is required.')
    if (!form.email.trim())     return setError('Email is required.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    if (form.password !== form.confirm) return setError('Passwords do not match.')
    setError('')
    setLoading(true)
    try {
      const res = await register({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email:    form.email.trim(),
        password: form.password,
        role:     'CUSTOMER',
      })
      const d = res.data?.data ?? res.data
      // Store minimal customer session
      localStorage.setItem('pp_customer', JSON.stringify({ name: d.fullName ?? d.username, username: d.username, role: d.role }))
      if (d.token) {
        // If backend returns a token on register, store it too
        localStorage.setItem('pp_token', d.token)
      }
      navigate('/order', { replace: true })
    } catch (err) {
      const msg = err.response?.data?.message ?? err.response?.data?.error ?? 'Registration failed. Please try again.'
      setError(String(msg))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="ca-page">
      <div className="ca-blobs">
        <div className="ca-blob ca-blob-1" />
        <div className="ca-blob ca-blob-2" />
      </div>

      <div className="ca-card scale-in">
        <Link to="/order" className="ca-logo">
          <span>🥐</span>
          <span>Pastry Point</span>
        </Link>

        <h2 className="ca-title">Create your account</h2>
        <p className="ca-sub">Join us for freshly baked goodness 🍰</p>

        {error && (
          <div className="ca-error">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="ca-form">
          <div className="ca-field">
            <label>Full Name</label>
            <input
              value={form.fullName}
              onChange={e => set('fullName', e.target.value)}
              placeholder="e.g. Priya Sharma"
              autoFocus
            />
          </div>

          <div className="ca-row">
            <div className="ca-field">
              <label>Username</label>
              <input
                value={form.username}
                onChange={e => set('username', e.target.value)}
                placeholder="Choose a username"
                autoComplete="username"
              />
            </div>
            <div className="ca-field">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="your@email.com"
              />
            </div>
          </div>

          <div className="ca-row">
            <div className="ca-field">
              <label>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                placeholder="Min. 6 characters"
              />
            </div>
            <div className="ca-field">
              <label>Confirm Password</label>
              <input
                type="password"
                value={form.confirm}
                onChange={e => set('confirm', e.target.value)}
                placeholder="Repeat password"
              />
            </div>
          </div>

          <button type="submit" className="ca-submit-btn" disabled={loading}>
            {loading ? '⏳ Creating Account…' : '🥐 Create Account'}
          </button>
        </form>

        <p className="ca-switch">
          Already have an account?{' '}
          <Link to="/customer/login">Sign in</Link>
        </p>

        <div className="ca-divider"><span>or</span></div>

        <Link to="/order" className="ca-guest-link">
          Continue as Guest →
        </Link>

        <p className="ca-staff-link">
          Staff? <Link to="/login">Staff portal</Link>
        </p>
      </div>
    </div>
  )
}
