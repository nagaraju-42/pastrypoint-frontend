import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import Button from '../../components/common/Button.jsx'
import Input  from '../../components/common/Input.jsx'

const FLOATING_ITEMS = [
  { emoji:'🥐', size:36, top:'12%', left:'8%',  delay:'0s',    dur:'4s' },
  { emoji:'🍰', size:28, top:'25%', left:'80%', delay:'1s',    dur:'5s' },
  { emoji:'🧁', size:32, top:'60%', left:'12%', delay:'0.5s',  dur:'4.5s' },
  { emoji:'🍪', size:26, top:'75%', left:'75%', delay:'1.5s',  dur:'3.5s' },
  { emoji:'☕', size:30, top:'40%', left:'88%', delay:'2s',    dur:'5.5s' },
  { emoji:'🥧', size:24, top:'85%', left:'40%', delay:'0.8s',  dur:'4.2s' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!username.trim()) { setError('Username is required'); return }
    if (!password)         { setError('Password is required'); return }
    setLoading(true)
    const result = await login(username.trim(), password)
    setLoading(false)
    if (result.ok) navigate('/pos', { replace:true })
    else setError(result.error)
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'linear-gradient(135deg, #1A0D05 0%, #2C1A0E 30%, #3D2314 60%, #6B4C2A 100%)', position:'relative', overflow:'hidden' }}>
      {/* Animated floating bakery items */}
      {FLOATING_ITEMS.map((item, i) => (
        <div key={i} style={{
          position:'absolute', top:item.top, left:item.left,
          fontSize:item.size, opacity:0.12, pointerEvents:'none',
          animation:`float ${item.dur} ease-in-out infinite`,
          animationDelay:item.delay, zIndex:0,
        }}>{item.emoji}</div>
      ))}

      {/* Decorative gradient orbs */}
      <div style={{ position:'fixed', top:-120, left:-120, width:450, height:450, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.12), transparent 65%)', pointerEvents:'none', zIndex:0 }} />
      <div style={{ position:'fixed', bottom:-100, right:-100, width:380, height:380, borderRadius:'50%', background:'radial-gradient(circle, rgba(194,133,106,0.1), transparent 65%)', pointerEvents:'none', zIndex:0 }} />

      {/* Left hero */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:60, color:'#FDF6EC', position:'relative', zIndex:1 }}>
        <div style={{ maxWidth:440, animation:'fadeUp 0.6s cubic-bezier(.22,.68,0,1.2)' }}>
          <div style={{
            fontSize:80, marginBottom:28,
            animation:'float 3s ease-in-out infinite',
            display:'inline-block',
            filter:'drop-shadow(0 8px 24px rgba(217,119,6,0.3))',
          }}>🥐</div>
          <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:48, fontWeight:800, lineHeight:1.12, marginBottom:22, color:'#FDF6EC' }}>
            Baked with love,<br />
            <span style={{ background:'linear-gradient(135deg,#F59E0B,#D97706)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>
              managed with care.
            </span>
          </h1>
          <p style={{ opacity:.6, fontSize:16, lineHeight:1.8, marginBottom:44 }}>
            Your complete bakery companion — from the first croissant of the morning to the last order of the night.
          </p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {[['🛒','Point of Sale'],['👨‍🍳','Kitchen Display'],['📦','Inventory'],['📊','Dashboard']].map(([ic,lb])=>(
              <div key={lb} style={{
                display:'flex', alignItems:'center', gap:10,
                background:'rgba(237,217,176,0.06)',
                backdropFilter:'blur(8px)', WebkitBackdropFilter:'blur(8px)',
                borderRadius:14, padding:'11px 16px',
                border:'1px solid rgba(237,217,176,0.08)',
                transition:'all 0.25s ease',
              }}
              onMouseEnter={e=>{
                e.currentTarget.style.background='rgba(237,217,176,0.1)'
                e.currentTarget.style.borderColor='rgba(237,217,176,0.15)'
                e.currentTarget.style.transform='translateY(-2px)'
              }}
              onMouseLeave={e=>{
                e.currentTarget.style.background='rgba(237,217,176,0.06)'
                e.currentTarget.style.borderColor='rgba(237,217,176,0.08)'
                e.currentTarget.style.transform=''
              }}>
                <span style={{ fontSize:20 }}>{ic}</span>
                <span style={{ fontSize:13, fontWeight:600, color:'rgba(237,217,176,0.8)' }}>{lb}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={{
        width:480, display:'flex', alignItems:'center', justifyContent:'center',
        padding:'48px 52px',
        background:'rgba(253,246,236,0.97)',
        backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
        boxShadow:'-12px 0 60px rgba(0,0,0,0.25)',
        position:'relative', zIndex:1,
      }}>
        <div style={{ width:'100%', animation:'fadeUp 0.5s cubic-bezier(.22,.68,0,1.2) 0.1s both' }}>
          <div style={{ textAlign:'center', marginBottom:38 }}>
            <div style={{
              width:64, height:64, borderRadius:18,
              background:'linear-gradient(135deg,#D97706,#92400E)',
              display:'inline-flex', alignItems:'center', justifyContent:'center',
              fontSize:30, boxShadow:'0 8px 28px rgba(217,119,6,0.35)',
              marginBottom:18,
            }}>🥐</div>
            <h2 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:30, fontWeight:800, color:'#2C1A0E', marginBottom:6 }}>Welcome back</h2>
            <p style={{ color:'#7C6352', fontSize:14 }}>Sign in to your bakery dashboard</p>
          </div>

          {error && (
            <div style={{
              background:'linear-gradient(135deg,#FEF2F2,#FEE2E2)',
              border:'1px solid #FECACA', borderRadius:12,
              padding:'12px 16px', fontSize:13, color:'#991B1B',
              marginBottom:22, display:'flex', alignItems:'center', gap:8,
              animation:'scaleIn 0.2s ease',
            }}>
              <span style={{ flexShrink:0 }}>⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:20 }}>
            <Input label="Username" placeholder="Enter your username" value={username} onChange={e=>setUsername(e.target.value)} autoFocus autoComplete="username" />
            <div style={{ position:'relative' }}>
              <Input label="Password" type={showPwd?'text':'password'} placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete="current-password" style={{ paddingRight:44 }} />
              <button type="button" onClick={()=>setShowPwd(v=>!v)} style={{
                position:'absolute', right:14, bottom:10, background:'none', border:'none',
                cursor:'pointer', color:'#7C6352', fontSize:15, padding:2,
                transition:'color 0.15s',
              }}
              onMouseEnter={e=>e.currentTarget.style.color='#D97706'}
              onMouseLeave={e=>e.currentTarget.style.color='#7C6352'}
              >
                {showPwd?'🙈':'👁'}
              </button>
            </div>
            <Button type="submit" loading={loading} fullWidth size="lg" style={{ marginTop:4 }}>
              Sign In to Pastry Point
            </Button>
          </form>

          <p style={{ textAlign:'center', marginTop:22, fontSize:13, color:'#7C6352' }}>
            New staff?{' '}<Link to="/register" style={{ color:'#D97706', fontWeight:700, transition:'opacity 0.15s' }} onMouseEnter={e=>e.currentTarget.style.opacity='0.8'} onMouseLeave={e=>e.currentTarget.style.opacity='1'}>Create account</Link>
          </p>

          {/* Demo creds */}
          <div style={{
            marginTop:30, padding:20,
            background:'linear-gradient(135deg,rgba(217,119,6,0.05),rgba(146,64,14,0.03))',
            borderRadius:16, border:'1px solid rgba(217,119,6,0.15)',
          }}>
            <p style={{ fontSize:10, fontWeight:800, color:'#92400E', textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:14 }}>✨ Quick Demo Login</p>
            {[
              {label:'Admin — Full Access',    u:'admin',   p:'admin123'},
              {label:'Cashier — POS + Kitchen',u:'cashier', p:'cash123'},
              {label:'Baker — Kitchen + Stock', u:'baker',  p:'bake123'},
            ].map(d=>(
              <button key={d.u} type="button" onClick={()=>{ setUsername(d.u); setPassword(d.p); setError('') }} style={{
                display:'block', width:'100%', textAlign:'left', padding:'7px 0',
                background:'none', border:'none', fontSize:12, color:'#92400E',
                cursor:'pointer', fontWeight:600, transition:'all 0.15s',
                borderRadius:6,
              }}
                onMouseEnter={e=>{e.currentTarget.style.color='#D97706'; e.currentTarget.style.paddingLeft='6px'}}
                onMouseLeave={e=>{e.currentTarget.style.color='#92400E'; e.currentTarget.style.paddingLeft='0'}}>
                {d.label}: <span style={{ color:'#3B1F0C' }}>{d.u} / {d.p}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
