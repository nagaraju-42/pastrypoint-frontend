export default function Card({ children, style={}, onClick, padding=22, glow=false, className='' }) {
  return (
    <div onClick={onClick} className={className} style={{
      background:'rgba(255,255,255,0.78)',
      backdropFilter:'blur(18px)',
      WebkitBackdropFilter:'blur(18px)',
      borderRadius:18,
      border:'1px solid rgba(237,217,176,0.55)',
      boxShadow: glow
        ? '0 4px 24px rgba(217,119,6,0.18), inset 0 1px 0 rgba(255,255,255,0.95)'
        : '0 2px 16px rgba(92,46,14,0.08), inset 0 1px 0 rgba(255,255,255,0.95)',
      padding,
      cursor: onClick ? 'pointer' : 'default',
      transition:'all 0.28s cubic-bezier(.4,0,.2,1)',
      position:'relative', overflow:'hidden',
      ...style,
    }}
    onMouseEnter={onClick ? e=>{
      e.currentTarget.style.transform='translateY(-3px)'
      e.currentTarget.style.boxShadow='0 12px 40px rgba(92,46,14,0.14), inset 0 1px 0 rgba(255,255,255,0.95)'
    } : undefined}
    onMouseLeave={onClick ? e=>{
      e.currentTarget.style.transform=''
      e.currentTarget.style.boxShadow= glow
        ? '0 4px 24px rgba(217,119,6,0.18), inset 0 1px 0 rgba(255,255,255,0.95)'
        : '0 2px 16px rgba(92,46,14,0.08), inset 0 1px 0 rgba(255,255,255,0.95)'
    } : undefined}
    >
      {children}
    </div>
  )
}

export function StatCard({ title, value, sub, icon, gradient='linear-gradient(135deg,#D97706,#92400E)' }) {
  return (
    <Card glow>
      {/* Decorative gradient orb */}
      <div style={{
        position:'absolute', top:-28, right:-28, width:100, height:100,
        borderRadius:'50%', background:gradient, opacity:0.10, filter:'blur(16px)',
        transition:'all 0.4s ease',
      }} />
      {/* Subtle top accent line */}
      <div style={{
        position:'absolute', top:0, left:20, right:20, height:2,
        background:gradient, borderRadius:'0 0 2px 2px', opacity:0.4,
      }} />
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:14, position:'relative' }}>
        <div style={{ flex:1 }}>
          <p style={{
            fontSize:10, fontWeight:800, color:'#7C6352', textTransform:'uppercase',
            letterSpacing:'0.08em', marginBottom:10,
          }}>{title}</p>
          <p style={{
            fontFamily:"'Playfair Display',Georgia,serif", fontSize:32, fontWeight:800,
            color:'#2C1A0E', lineHeight:1,
          }}>{value}</p>
          {sub && <p style={{ fontSize:12, color:'#7C6352', marginTop:8, fontWeight:500 }}>{sub}</p>}
        </div>
        {icon && (
          <div style={{
            background:gradient, borderRadius:14, padding:12, fontSize:22,
            flexShrink:0, boxShadow:'0 6px 16px rgba(217,119,6,0.3)',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  )
}
