export default function Modal({ open, onClose, title, children, width=500 }) {
  if (!open) return null
  return (
    <div onClick={onClose} style={{
      position:'fixed', inset:0, zIndex:1000,
      background:'rgba(44,26,14,0.5)',
      backdropFilter:'blur(8px)',
      WebkitBackdropFilter:'blur(8px)',
      display:'flex', alignItems:'center', justifyContent:'center', padding:16,
      animation:'fadeIn 0.2s ease',
    }}>
      <div onClick={e=>e.stopPropagation()} style={{
        background:'linear-gradient(160deg, #FFFBF5 0%, #FDF6EC 100%)',
        borderRadius:22,
        border:'1px solid rgba(237,217,176,0.7)',
        width:'100%', maxWidth:width,
        maxHeight:'90vh', overflowY:'auto',
        boxShadow:'0 24px 80px rgba(44,26,14,0.28), 0 0 0 1px rgba(237,217,176,0.3)',
        animation:'scaleIn 0.25s cubic-bezier(.22,.68,0,1.2)',
      }}>
        <div style={{
          display:'flex', alignItems:'center', justifyContent:'space-between',
          padding:'20px 26px',
          borderBottom:'1px solid rgba(237,217,176,0.6)',
          background:'rgba(255,255,255,0.5)',
          borderRadius:'22px 22px 0 0',
        }}>
          <h3 style={{
            fontFamily:"'Playfair Display',Georgia,serif", fontSize:20, fontWeight:700,
            color:'#2C1A0E',
          }}>{title}</h3>
          <button onClick={onClose} style={{
            width:34, height:34, borderRadius:10,
            border:'1px solid rgba(237,217,176,0.5)',
            background:'rgba(255,255,255,0.6)',
            fontSize:18, color:'#7C6352', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
            transition:'all 0.2s ease',
          }}
            onMouseEnter={e=>{
              e.currentTarget.style.background='rgba(239,68,68,0.08)'
              e.currentTarget.style.color='#EF4444'
              e.currentTarget.style.borderColor='rgba(239,68,68,0.3)'
            }}
            onMouseLeave={e=>{
              e.currentTarget.style.background='rgba(255,255,255,0.6)'
              e.currentTarget.style.color='#7C6352'
              e.currentTarget.style.borderColor='rgba(237,217,176,0.5)'
            }}>✕</button>
        </div>
        <div style={{ padding:'24px 26px' }}>{children}</div>
      </div>
    </div>
  )
}
