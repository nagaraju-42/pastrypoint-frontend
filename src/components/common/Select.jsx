export default function Select({ label, error, children, style={}, ...props }) {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
      {label && (
        <label style={{
          fontSize:11, fontWeight:700, color:'#7C6352', textTransform:'uppercase',
          letterSpacing:'0.07em',
        }}>
          {label}
        </label>
      )}
      <select {...props} style={{
        padding:'11px 16px', fontSize:14, borderRadius:10,
        border:`1.5px solid ${error ? '#EF4444' : '#E8D5B7'}`,
        background:'rgba(255,255,255,0.88)', color:'#2C1A0E',
        width:'100%', cursor:'pointer',
        transition:'all 0.22s cubic-bezier(.4,0,.2,1)',
        appearance:'none',
        backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237C6352' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
        backgroundRepeat:'no-repeat',
        backgroundPosition:'right 14px center',
        paddingRight:36,
        ...style,
      }}>
        {children}
      </select>
      {error && <span style={{ fontSize:11, color:'#EF4444', fontWeight:500 }}>{error}</span>}
    </div>
  )
}
