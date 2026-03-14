import { useState, createContext, useContext } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const NAV_ITEMS = [
  { to:'/dashboard', emoji:'📊', label:'Dashboard',    roles:['ADMIN','MANAGER'] },
  { to:'/pos',       emoji:'🛒', label:'Point of Sale', roles:['ADMIN','MANAGER','CASHIER'] },
  { to:'/kitchen',   emoji:'👨‍🍳', label:'Kitchen',       roles:['ADMIN','MANAGER','BAKER','CASHIER'] },
  { to:'/inventory', emoji:'📦', label:'Inventory',     roles:['ADMIN','MANAGER','BAKER'] },
  { to:'/products',  emoji:'🧁', label:'Products',      roles:['ADMIN','MANAGER'] },
  { to:'/orders',    emoji:'📋', label:'Order History',  roles:['ADMIN','MANAGER','CASHIER'] },
]

// Context for sidebar state
export const SidebarContext = createContext({ collapsed: false, setCollapsed: () => {} })
export function useSidebar() { return useContext(SidebarContext) }

export default function Sidebar() {
  const { user, logout, can } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const width = collapsed ? 72 : 260

  const sidebar = (
    <aside style={{
      width, minHeight:'100vh', position:'fixed', left:0, top:0, bottom:0,
      background:'linear-gradient(180deg, #1A0D05 0%, #2C1A0E 40%, #3D2314 70%, #1A0D05 100%)',
      display:'flex', flexDirection:'column', zIndex:200,
      boxShadow:'4px 0 32px rgba(0,0,0,0.35)',
      transition:'width 0.3s cubic-bezier(.4,0,.2,1)',
      overflow:'hidden',
    }}>

      {/* Decorative grain texture */}
      <div style={{ position:'absolute', inset:0, backgroundImage:'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.04\'/%3E%3C/svg%3E")', pointerEvents:'none', zIndex:0 }} />

      {/* Subtle amber glow at top */}
      <div style={{ position:'absolute', top:-60, left:'50%', transform:'translateX(-50%)', width:200, height:200, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.08), transparent 70%)', pointerEvents:'none', zIndex:0 }} />

      {/* Brand */}
      <div style={{ padding: collapsed ? '24px 12px 20px' : '24px 20px 20px', borderBottom:'1px solid rgba(237,217,176,0.08)', position:'relative', zIndex:1, flexShrink:0, display:'flex', alignItems:'center', gap:12, justifyContent: collapsed ? 'center' : 'flex-start' }}>
        <div style={{
          width:42, height:42, borderRadius:12, flexShrink:0,
          background:'linear-gradient(135deg,#D97706,#92400E)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:22, boxShadow:'0 4px 16px rgba(217,119,6,0.35)',
          animation:'glow 4s ease-in-out infinite',
        }}>
          🥐
        </div>
        {!collapsed && (
          <div style={{ overflow:'hidden', whiteSpace:'nowrap' }}>
            <p style={{ fontFamily:"'Playfair Display',Georgia,serif", color:'#FDF6EC', fontWeight:800, fontSize:17, lineHeight:1.1 }}>Pastry Point</p>
            <p style={{ color:'rgba(237,217,176,0.35)', fontSize:9, textTransform:'uppercase', letterSpacing:'0.14em', marginTop:3 }}>Bakery Management</p>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button onClick={()=>setCollapsed(v=>!v)} style={{
        position:'absolute', top:30, right:-13, zIndex:10,
        width:26, height:26, borderRadius:'50%',
        background:'linear-gradient(135deg,#D97706,#92400E)',
        border:'2px solid #1A0D05',
        color:'#FDF6EC', fontSize:12, cursor:'pointer',
        display:'flex', alignItems:'center', justifyContent:'center',
        transition:'all 0.2s ease',
        boxShadow:'0 2px 8px rgba(0,0,0,0.3)',
      }}
      onMouseEnter={e=>e.currentTarget.style.transform='scale(1.15)'}
      onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}
      >
        {collapsed ? '›' : '‹'}
      </button>

      {/* Nav */}
      <nav style={{ flex:1, padding: collapsed ? '16px 8px' : '16px 12px', display:'flex', flexDirection:'column', gap:2, position:'relative', zIndex:1, overflowY:'auto', overflowX:'hidden' }}>
        {!collapsed && <p style={{ fontSize:9, fontWeight:700, color:'rgba(237,217,176,0.2)', letterSpacing:'0.15em', textTransform:'uppercase', padding:'0 10px', marginBottom:8 }}>Navigation</p>}
        {NAV_ITEMS.filter(item=>can(...item.roles)).map(item=>(
          <NavLink key={item.to} to={item.to} title={collapsed ? item.label : undefined}
            style={({isActive})=>({
              display:'flex', alignItems:'center', gap:11,
              padding: collapsed ? '10px 0' : '10px 14px',
              justifyContent: collapsed ? 'center' : 'flex-start',
              borderRadius:12, textDecoration:'none', fontSize:14,
              fontWeight: isActive ? 700 : 400,
              background: isActive ? 'linear-gradient(135deg,rgba(217,119,6,0.9),rgba(146,64,14,0.9))' : 'transparent',
              color: isActive ? '#FDF6EC' : 'rgba(237,217,176,0.5)',
              boxShadow: isActive ? '0 4px 14px rgba(217,119,6,0.25), inset 0 1px 0 rgba(255,255,255,0.08)' : 'none',
              transition:'all 0.2s ease',
              position:'relative',
              whiteSpace:'nowrap', overflow:'hidden',
            })}
            onMouseEnter={e=>{
              if(!e.currentTarget.style.background.includes('217,119,6,0.9')){
                e.currentTarget.style.background='rgba(237,217,176,0.06)'
                e.currentTarget.style.color='rgba(237,217,176,0.85)'
              }
            }}
            onMouseLeave={e=>{
              if(!e.currentTarget.style.background.includes('217,119,6,0.9')){
                e.currentTarget.style.background='transparent'
                e.currentTarget.style.color='rgba(237,217,176,0.5)'
              }
            }}
          >
            <span style={{ fontSize:18, flexShrink:0, width:24, textAlign:'center' }}>{item.emoji}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User card */}
      <div style={{ padding: collapsed ? '14px 8px 16px' : '14px 12px 18px', borderTop:'1px solid rgba(237,217,176,0.08)', position:'relative', zIndex:1, flexShrink:0 }}>
        {!collapsed ? (
          <>
            <div style={{ background:'rgba(237,217,176,0.06)', borderRadius:12, padding:'12px 14px', marginBottom:8, border:'1px solid rgba(237,217,176,0.06)' }}>
              {/* Avatar + name */}
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                <div style={{
                  width:32, height:32, borderRadius:10,
                  background:'linear-gradient(135deg,rgba(217,119,6,0.3),rgba(146,64,14,0.3))',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:14, color:'#FDF6EC', fontWeight:700, flexShrink:0,
                  border:'1px solid rgba(237,217,176,0.12)',
                }}>{user?.fullName?.charAt(0) || '?'}</div>
                <div style={{ overflow:'hidden' }}>
                  <p style={{ color:'#FDF6EC', fontWeight:700, fontSize:13, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                    {user?.fullName}
                  </p>
                </div>
              </div>
              <span style={{
                display:'inline-block', padding:'3px 10px', borderRadius:20,
                background:'linear-gradient(135deg,#D97706,#92400E)',
                color:'#FDF6EC', fontSize:9, fontWeight:700,
                letterSpacing:'0.06em', textTransform:'uppercase',
              }}>
                {user?.role}
              </span>
            </div>
            <button onClick={()=>{ logout(); navigate('/login') }} style={{
              width:'100%', padding:'9px 14px', borderRadius:10, background:'none',
              border:'1px solid rgba(237,217,176,0.08)', color:'rgba(237,217,176,0.35)',
              fontSize:13, cursor:'pointer', textAlign:'left', transition:'all 0.2s',
              display:'flex', alignItems:'center', gap:8,
            }}
            onMouseEnter={e=>{
              e.currentTarget.style.background='rgba(239,68,68,0.12)'
              e.currentTarget.style.color='#FCA5A5'
              e.currentTarget.style.borderColor='rgba(239,68,68,0.25)'
            }}
            onMouseLeave={e=>{
              e.currentTarget.style.background='none'
              e.currentTarget.style.color='rgba(237,217,176,0.35)'
              e.currentTarget.style.borderColor='rgba(237,217,176,0.08)'
            }}>
              🚪 Sign Out
            </button>
          </>
        ) : (
          <button onClick={()=>{ logout(); navigate('/login') }} title="Sign Out" style={{
            width:'100%', padding:10, borderRadius:10, background:'none',
            border:'1px solid rgba(237,217,176,0.08)', color:'rgba(237,217,176,0.4)',
            fontSize:16, cursor:'pointer', display:'flex', justifyContent:'center',
            transition:'all 0.2s',
          }}
          onMouseEnter={e=>{
            e.currentTarget.style.background='rgba(239,68,68,0.12)'
            e.currentTarget.style.color='#FCA5A5'
          }}
          onMouseLeave={e=>{
            e.currentTarget.style.background='none'
            e.currentTarget.style.color='rgba(237,217,176,0.4)'
          }}>
            🚪
          </button>
        )}
      </div>
    </aside>
  )

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, mobileOpen, setMobileOpen, width }}>
      {sidebar}
    </SidebarContext.Provider>
  )
}
