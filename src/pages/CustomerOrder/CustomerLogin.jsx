import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../../api/authService'
import './CustomerAuth.css'

export default function CustomerLogin() {
  const navigate = useNavigate()
  const [form, setForm]     = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.username.trim()) return setError('Username is required.')
    if (!form.password)        return setError('Password is required.')
    setError('')
    setLoading(true)
    try {
      const res = await login(form.username.trim(), form.password)
      const d   = res.data?.data ?? res.data
      // Store minimal customer session
      localStorage.setItem('pp_customer', JSON.stringify({ name: d.fullName ?? d.username, username: d.username, role: d.role }))
      // If staff role, redirect to staff portal; else go to order page
      const staffRoles = ['ADMIN', 'MANAGER', 'CASHIER', 'BAKER']
      if (staffRoles.includes(d.role)) {
        localStorage.setItem('pp_token', d.token)
        localStorage.setItem('pp_user', JSON.stringify(d))
        navigate('/pos', { replace: true })
      } else {
        navigate('/order', { replace: true })
      }
    } catch (err) {
      const msg = err.response?.data?.message ?? err.response?.data?.error ?? 'Invalid username or password.'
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

        <h2 className="ca-title">Welcome back!</h2>
        <p className="ca-sub">Sign in to your account to continue</p>

        {error && (
          <div className="ca-error">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="ca-form">
          <div className="ca-field">
            <label>Username</label>
            <input
              value={form.username}
              onChange={e => set('username', e.target.value)}
              placeholder="Your username"
              autoFocus
              autoComplete="username"
            />
          </div>

          <div className="ca-field">
            <label>Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => set('password', e.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="ca-submit-btn" disabled={loading}>
            {loading ? '⏳ Signing in…' : '🔐 Sign In'}
          </button>
        </form>

        <p className="ca-switch">
          Don't have an account?{' '}
          <Link to="/customer/register">Register here</Link>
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
