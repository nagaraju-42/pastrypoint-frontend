export default function Spinner({ size=32 }) {
  return (
    <div style={{
      width:size, height:size,
      border:`3px solid rgba(237,217,176,0.4)`,
      borderTopColor:'#D97706',
      borderRadius:'50%',
      animation:'spin 0.65s linear infinite',
      flexShrink:0,
    }} />
  )
}

export function FullPageSpinner() {
  return (
    <div style={{
      display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', height:'70vh', gap:18,
      animation:'fadeIn 0.3s ease',
    }}>
      <div style={{
        fontSize:48, animation:'float 2.5s ease-in-out infinite',
        filter:'drop-shadow(0 4px 12px rgba(217,119,6,0.2))',
      }}>🥐</div>
      <Spinner size={38} />
      <p style={{
        color:'#7C6352', fontSize:13, fontWeight:500,
        animation:'pulse 1.5s ease-in-out infinite',
      }}>Loading…</p>
    </div>
  )
}
