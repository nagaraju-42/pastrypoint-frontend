export default function EmptyState({ icon='📭', title, description, action }) {
  return (
    <div style={{
      textAlign:'center', padding:'56px 24px',
      animation:'fadeUp 0.35s cubic-bezier(.22,.68,0,1.2)',
    }}>
      <div style={{
        fontSize:58, marginBottom:16,
        animation:'float 3s ease-in-out infinite',
        display:'inline-block',
        filter:'drop-shadow(0 4px 12px rgba(217,119,6,0.15))',
      }}>{icon}</div>
      <p style={{
        fontFamily:"'Playfair Display',Georgia,serif", fontSize:19, fontWeight:700,
        color:'#3B1F0C', marginBottom:10,
      }}>{title}</p>
      {description && (
        <p style={{
          fontSize:13, color:'#7C6352', marginBottom:24,
          maxWidth:320, margin:'0 auto 24px', lineHeight:1.7,
        }}>{description}</p>
      )}
      {action}
    </div>
  )
}
