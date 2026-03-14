import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../../api/authService.js'
import { ROLES } from '../../utils/constants.js'
import { showToast } from '../../components/common/Toast.jsx'
import Button from '../../components/common/Button.jsx'
import Input  from '../../components/common/Input.jsx'
import Select from '../../components/common/Select.jsx'

export default function Register() {
  const navigate = useNavigate()
  const [form,    setForm]    = useState({ username: '', password: '', email: '', fullName: '', role: 'CASHIER' })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError,setApiError]= useState('')

  const set = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  function validate() {
    const e = {}
    if (!form.username.trim() || form.username.length < 3) e.username = 'Min 3 characters'
    if (!form.password        || form.password.length  < 6) e.password  = 'Min 6 characters'
    if (!form.email.trim()    || !form.email.includes('@')) e.email    = 'Valid email required'
    if (!form.fullName.trim())                              e.fullName  = 'Full name required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    if (!validate()) return
    setLoading(true)
    try {
      await register(form)
      showToast('Account created! Please log in.', 'success')
      navigate('/login')
    } catch (err) {
      setApiError(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
      background:'linear-gradient(135deg, #1A0D05 0%, #2C1A0E 30%, #3D2314 60%, #6B4C2A 100%)',
      padding:20, position:'relative', overflow:'hidden',
    }}>
      {/* Decorative gradient orbs */}
      <div style={{ position:'fixed', top:-100, right:-100, width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.12), transparent 65%)', pointerEvents:'none' }} />
      <div style={{ position:'fixed', bottom:-80, left:-80, width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle, rgba(194,133,106,0.1), transparent 65%)', pointerEvents:'none' }} />

      {/* Floating bakery items */}
      {[
        { emoji:'🧁', top:'10%', left:'15%', size:30, delay:'0s' },
        { emoji:'🍰', top:'80%', right:'12%', size:28, delay:'1s' },
        { emoji:'🥐', top:'50%', left:'5%', size:34, delay:'0.5s' },
      ].map((item, i) => (
        <div key={i} style={{
          position:'absolute', top:item.top, left:item.left, right:item.right,
          fontSize:item.size, opacity:0.1, pointerEvents:'none',
          animation:`float 4s ease-in-out infinite`, animationDelay:item.delay,
        }}>{item.emoji}</div>
      ))}

      <div style={{
        background:'rgba(253,246,236,0.97)',
        backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
        borderRadius:24, padding:'44px 44px',
        width:'100%', maxWidth:480,
        boxShadow:'0 24px 80px rgba(0,0,0,0.3), 0 0 0 1px rgba(237,217,176,0.3)',
        position:'relative', zIndex:1,
        animation:'scaleIn 0.35s cubic-bezier(.22,.68,0,1.2)',
      }}>
        <div style={{ textAlign:'center', marginBottom:34 }}>
          <div style={{
            width:64, height:64, borderRadius:18,
            background:'linear-gradient(135deg,#D97706,#92400E)',
            display:'inline-flex', alignItems:'center', justifyContent:'center',
            fontSize:30, boxShadow:'0 8px 28px rgba(217,119,6,0.35)',
            marginBottom:18,
          }}>🥐</div>
          <h2 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:28, fontWeight:800, color:'#2C1A0E', marginBottom:6 }}>Create Staff Account</h2>
          <p style={{ color:'#7C6352', fontSize:14 }}>Fill in the details below to get started</p>
        </div>

        {apiError && (
          <div style={{
            background:'linear-gradient(135deg,#FEF2F2,#FEE2E2)',
            border:'1px solid #FECACA', borderRadius:12,
            padding:'12px 16px', fontSize:13, color:'#991B1B',
            marginBottom:22, display:'flex', alignItems:'center', gap:8,
            animation:'scaleIn 0.2s ease',
          }}>
            <span style={{ flexShrink:0 }}>⚠️</span> {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:18 }}>
          <Input label="Full Name"  placeholder="e.g. Priya Sharma"    value={form.fullName}  onChange={set('fullName')}  error={errors.fullName}  autoFocus />
          <Input label="Username"   placeholder="min 3 characters"     value={form.username}  onChange={set('username')}  error={errors.username} />
          <Input label="Email"      placeholder="work@bakery.com"       value={form.email}     onChange={set('email')}     error={errors.email}    type="email" />
          <Input label="Password"   placeholder="min 6 characters"     value={form.password}  onChange={set('password')}  error={errors.password} type="password" />
          <Select label="Role" value={form.role} onChange={set('role')}>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </Select>

          <Button type="submit" loading={loading} fullWidth size="lg" style={{ marginTop:4 }}>
            Create Account
          </Button>
        </form>

        <p style={{ textAlign:'center', marginTop:22, fontSize:13, color:'#7C6352' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color:'#D97706', fontWeight:700, transition:'opacity 0.15s' }}
            onMouseEnter={e=>e.currentTarget.style.opacity='0.8'}
            onMouseLeave={e=>e.currentTarget.style.opacity='1'}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
