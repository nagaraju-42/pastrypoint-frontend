export default function Input({ label, error, helperText, icon, style={}, ...props }) {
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
      <div style={{ position:'relative' }}>
        {icon && (
          <span style={{
            position:'absolute', left:14, top:'50%', transform:'translateY(-50%)',
            fontSize:14, color:'#7C6352', pointerEvents:'none', zIndex:1,
          }}>{icon}</span>
        )}
        <input {...props} style={{
          padding: icon ? '11px 16px 11px 38px' : '11px 16px',
          fontSize:14, borderRadius:10,
          border:`1.5px solid ${error ? '#EF4444' : '#E8D5B7'}`,
          background:'rgba(255,255,255,0.88)', color:'#2C1A0E',
          width:'100%',
          transition:'all 0.22s cubic-bezier(.4,0,.2,1)',
          ...style,
        }} />
      </div>
      {error      && <span style={{ fontSize:11, color:'#EF4444', fontWeight:500 }}>{error}</span>}
      {helperText && <span style={{ fontSize:11, color:'#7C6352' }}>{helperText}</span>}
    </div>
  )
}
