import { useState, useCallback, useEffect } from 'react'

let _show = null
export function showToast(msg, type='success') { if (_show) _show(msg, type) }

const ICONS = { success:'✓', error:'✕', info:'ℹ', warning:'⚠' }

export function ToastContainer() {
  const [toasts, setToasts] = useState([])
  const show = useCallback((msg, type='success') => {
    const id = Date.now()
    setToasts(prev=>[...prev,{id,msg,type}])
    setTimeout(()=>setToasts(prev=>prev.filter(t=>t.id!==id)), 4200)
  },[])
  useEffect(()=>{ _show=show; return ()=>{ _show=null } },[show])

  const STYLES = {
    success: { bg:'linear-gradient(135deg,#065F46,#047857)', border:'#10B981', iconBg:'rgba(16,185,129,0.3)' },
    error:   { bg:'linear-gradient(135deg,#991B1B,#B91C1C)', border:'#EF4444', iconBg:'rgba(239,68,68,0.3)'  },
    info:    { bg:'linear-gradient(135deg,#1E40AF,#1D4ED8)', border:'#60A5FA', iconBg:'rgba(96,165,250,0.3)'  },
    warning: { bg:'linear-gradient(135deg,#92400E,#B45309)', border:'#F59E0B', iconBg:'rgba(245,158,11,0.3)' },
  }

  return (
    <div style={{ position:'fixed', top:20, right:20, zIndex:9999, display:'flex', flexDirection:'column', gap:10 }}>
      {toasts.map(t => {
        const s = STYLES[t.type] || STYLES.success
        return (
          <div key={t.id} style={{
            background:s.bg, color:'#fff', padding:'13px 18px', borderRadius:14,
            fontSize:13, fontWeight:600, boxShadow:'0 8px 32px rgba(0,0,0,0.22)',
            maxWidth:380, display:'flex', alignItems:'center', gap:11,
            border:`1px solid ${s.border}`,
            animation:'slideInRight 0.3s cubic-bezier(.22,.68,0,1.2)',
            position:'relative', overflow:'hidden',
          }}>
            {/* Icon */}
            <span style={{
              width:26, height:26, borderRadius:8, background:s.iconBg,
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:13, fontWeight:800, flexShrink:0,
            }}>{ICONS[t.type]||'✓'}</span>
            <span style={{ flex:1 }}>{t.msg}</span>
            <button onClick={()=>setToasts(p=>p.filter(x=>x.id!==t.id))} style={{
              color:'rgba(255,255,255,0.6)', background:'none', border:'none',
              fontSize:18, cursor:'pointer', lineHeight:1, padding:2,
              transition:'color 0.15s',
            }}
            onMouseEnter={e=>e.currentTarget.style.color='#fff'}
            onMouseLeave={e=>e.currentTarget.style.color='rgba(255,255,255,0.6)'}
            >×</button>
            {/* Progress bar */}
            <div style={{
              position:'absolute', bottom:0, left:0, height:3,
              background:'rgba(255,255,255,0.3)', borderRadius:'0 0 14px 14px',
              animation:'progressBar 4.2s linear forwards',
            }} />
          </div>
        )
      })}
    </div>
  )
}
