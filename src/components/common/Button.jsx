const VARIANTS = {
  primary:   { bg:'linear-gradient(135deg,#D97706,#92400E)', color:'#fff',     border:'transparent',  shadow:'0 4px 14px rgba(217,119,6,0.35)' },
  secondary: { bg:'rgba(255,255,255,0.85)',                  color:'#3B1F0C',  border:'#E8D5B7',      shadow:'0 2px 8px rgba(92,46,14,0.08)'   },
  danger:    { bg:'linear-gradient(135deg,#EF4444,#B91C1C)', color:'#fff',     border:'transparent',  shadow:'0 4px 14px rgba(239,68,68,0.3)'  },
  success:   { bg:'linear-gradient(135deg,#059669,#047857)', color:'#fff',     border:'transparent',  shadow:'0 4px 14px rgba(5,150,105,0.3)'  },
  ghost:     { bg:'transparent',                              color:'#7C6352', border:'transparent',  shadow:'none'                            },
  outline:   { bg:'transparent',                              color:'#D97706', border:'#D97706',      shadow:'none'                            },
  warm:      { bg:'linear-gradient(135deg,#F59E0B,#D97706)', color:'#fff',     border:'transparent',  shadow:'0 4px 14px rgba(245,158,11,0.35)'},
}
const SIZES = {
  sm: { padding:'6px 14px',  fontSize:12, gap:5,  radius:8  },
  md: { padding:'10px 20px', fontSize:13, gap:7,  radius:10 },
  lg: { padding:'13px 28px', fontSize:15, gap:8,  radius:12 },
}

export default function Button({ children, variant='primary', size='md', loading=false, disabled=false, onClick, type='button', style={}, fullWidth=false, icon }) {
  const v = VARIANTS[variant] || VARIANTS.primary
  const s = SIZES[size] || SIZES.md
  const isDisabled = disabled || loading
  return (
    <button type={type} disabled={isDisabled} onClick={onClick} style={{
      display:'inline-flex', alignItems:'center', justifyContent:'center',
      gap:s.gap, padding:s.padding, fontSize:s.fontSize, fontWeight:700,
      borderRadius:s.radius, border:`1.5px solid ${v.border}`,
      background:v.bg, color:v.color,
      boxShadow: isDisabled ? 'none' : v.shadow,
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      opacity: isDisabled ? 0.55 : 1,
      transition:'all 0.22s cubic-bezier(.4,0,.2,1)',
      whiteSpace:'nowrap',
      width: fullWidth ? '100%' : 'auto',
      letterSpacing:'0.01em',
      position:'relative', overflow:'hidden',
      ...style,
    }}
    onMouseEnter={e=>{
      if(!isDisabled){
        e.currentTarget.style.transform='translateY(-2px)'
        e.currentTarget.style.filter='brightness(1.1)'
        e.currentTarget.style.boxShadow= v.shadow.includes('none') ? 'none' : v.shadow.replace(/\d+px\s/g, m => `${parseInt(m)+2}px `)
      }
    }}
    onMouseLeave={e=>{
      e.currentTarget.style.transform=''
      e.currentTarget.style.filter=''
      e.currentTarget.style.boxShadow= isDisabled ? 'none' : v.shadow
    }}
    onMouseDown={e=>{ if(!isDisabled) e.currentTarget.style.transform='translateY(0) scale(0.98)' }}
    onMouseUp={e=>{ if(!isDisabled) e.currentTarget.style.transform='translateY(-2px)' }}
    >
      {loading && <span style={{ width:14,height:14,border:'2.5px solid rgba(255,255,255,0.3)',borderTopColor:'currentColor',borderRadius:'50%',display:'inline-block',animation:'spin 0.6s linear infinite',flexShrink:0 }} />}
      {!loading && icon && <span style={{ fontSize: s.fontSize + 2, lineHeight:1, flexShrink:0 }}>{icon}</span>}
      {children}
    </button>
  )
}
