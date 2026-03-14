import { STATUS_META } from '../../utils/constants.js'

const COLOR_MAP = {
  amber:  { bg:'linear-gradient(135deg,#FEF3C7,#FDE68A)', color:'#92400E', border:'#FCD34D' },
  green:  { bg:'linear-gradient(135deg,#D1FAE5,#A7F3D0)', color:'#065F46', border:'#6EE7B7' },
  red:    { bg:'linear-gradient(135deg,#FEE2E2,#FECACA)', color:'#991B1B', border:'#FCA5A5' },
  blue:   { bg:'linear-gradient(135deg,#DBEAFE,#BFDBFE)', color:'#1E40AF', border:'#93C5FD' },
  purple: { bg:'linear-gradient(135deg,#EDE9FE,#DDD6FE)', color:'#5B21B6', border:'#C4B5FD' },
  gray:   { bg:'linear-gradient(135deg,#F5F0EA,#EDD9B0)', color:'#6B4C2A', border:'#D4B896' },
}

export default function Badge({ children, color, status, pulse: showPulse }) {
  let c
  if (status && STATUS_META[status]) {
    const m = STATUS_META[status]
    c = { bg:m.bg, color:m.color, border:m.dot }
  } else {
    c = COLOR_MAP[color] || COLOR_MAP.gray
  }
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:5, padding:'4px 12px',
      borderRadius:20, fontSize:11, fontWeight:700, whiteSpace:'nowrap',
      background:c.bg, color:c.color, border:`1px solid ${c.border}`,
      letterSpacing:'0.03em',
      transition:'all 0.2s ease',
      animation: showPulse ? 'pulse 2s ease-in-out infinite' : 'none',
    }}>
      {children}
    </span>
  )
}
