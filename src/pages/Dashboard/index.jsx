import { useState, useEffect } from 'react'
import { getDashboardStats } from '../../api/dashboardService.js'
import { FullPageSpinner } from '../../components/common/Spinner.jsx'
import { StatCard } from '../../components/common/Card.jsx'
import Card from '../../components/common/Card.jsx'
import { inr, inrCompact } from '../../utils/constants.js'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts'

const STATUS_COLORS = { PENDING:'#F59E0B', PREPARING:'#3B82F6', READY:'#10B981', COMPLETED:'#6B7280', CANCELLED:'#EF4444' }

export default function Dashboard() {
  const [stats, setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  useEffect(() => {
    getDashboardStats()
      .then(r => setStats(r.data.data))
      .catch(e => setError(e.response?.data?.error || 'Access denied. Admin or Manager role required.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <FullPageSpinner />
  if (error) return (
    <div className="page-wrapper">
      <div className="alert-banner danger">⚠️ {error}</div>
    </div>
  )

  const statusEntries = Object.entries(stats?.ordersByStatus || {})
  const totalOrders   = statusEntries.reduce((s,[,v])=>s+v,0)

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header" style={{ marginBottom:28 }}>
        <div className="page-header-left">
          <div className="page-header-icon">📊</div>
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">{new Date().toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:18, marginBottom:32 }}>
        {[
          { title:"Today's Revenue",   value:inrCompact(stats?.todayRevenue), sub:'Completed today',      icon:'💰', gradient:'linear-gradient(135deg,#D97706,#92400E)' },
          { title:'Week Revenue',      value:inrCompact(stats?.weekRevenue),  sub:'Mon – today',          icon:'📈', gradient:'linear-gradient(135deg,#059669,#047857)' },
          { title:"Today's Orders",    value:stats?.todayOrders??0,           sub:`${stats?.pendingOrders??0} pending`,icon:'🛒', gradient:'linear-gradient(135deg,#2563EB,#1D4ED8)' },
          { title:'Low Stock Alerts',  value:stats?.lowStockIngredients??0,   sub:'Need restocking',      icon:'⚠️', gradient: (stats?.lowStockIngredients??0)>0?'linear-gradient(135deg,#EF4444,#B91C1C)':'linear-gradient(135deg,#059669,#047857)' },
        ].map((s,i)=>(
          <div key={i} className="fade-up"><StatCard {...s} /></div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:20, marginBottom:24 }}>
        {/* Area chart */}
        <Card padding={26}>
          <h2 className="section-title">📅 7-Day Revenue</h2>
          {stats?.dailyRevenue?.length>0 ? (
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={stats.dailyRevenue} margin={{top:4,right:4,bottom:0,left:-16}}>
                <defs>
                  <linearGradient id="amberGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#D97706" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.02}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(237,217,176,0.4)" vertical={false} />
                <XAxis dataKey="date" tick={{fontSize:11,fill:'#7C6352'}} axisLine={false} tickLine={false} />
                <YAxis tick={{fontSize:11,fill:'#7C6352'}} axisLine={false} tickLine={false} tickFormatter={v=>v>=1000?`₹${(v/1000).toFixed(0)}k`:`₹${v}`} />
                <Tooltip formatter={v=>[inr(v),'Revenue']} contentStyle={{borderRadius:12,border:'1px solid #E8D5B7',background:'rgba(253,246,236,0.97)',fontSize:12,boxShadow:'0 4px 16px rgba(92,46,14,0.12)'}} />
                <Area type="monotone" dataKey="revenue" stroke="#D97706" strokeWidth={2.5} fill="url(#amberGrad)" dot={{fill:'#D97706',r:4,strokeWidth:2,stroke:'#fff'}} activeDot={{r:6,fill:'#92400E',stroke:'#FDF6EC',strokeWidth:2}} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <p style={{color:'#7C6352',textAlign:'center',paddingTop:70,fontSize:14}}>No revenue data yet</p>}
        </Card>

        {/* Status breakdown */}
        <Card padding={26}>
          <h2 className="section-title">🍩 Order Status</h2>
          {statusEntries.length===0 ? <p style={{color:'#7C6352',fontSize:14}}>No orders yet</p> : (
            <div style={{display:'flex',flexDirection:'column',gap:16}}>
              {statusEntries.map(([status,count])=>{
                const pct = totalOrders>0?Math.round((count/totalOrders)*100):0
                return (
                  <div key={status}>
                    <div style={{display:'flex',justifyContent:'space-between',fontSize:13,marginBottom:6}}>
                      <span style={{fontWeight:600,color:'#3B1F0C'}}>{status}</span>
                      <span style={{color:'#7C6352',fontWeight:500}}>{count} ({pct}%)</span>
                    </div>
                    <div style={{height:8,background:'rgba(237,217,176,0.4)',borderRadius:6,overflow:'hidden'}}>
                      <div style={{height:'100%',width:`${pct}%`,background:STATUS_COLORS[status]||'#6B7280',borderRadius:6,transition:'width 1s cubic-bezier(.4,0,.2,1)'}} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Top products */}
      {stats?.topProducts?.length>0 && (
        <Card padding={26} style={{ marginBottom:24 }}>
          <h2 className="section-title">🏆 Top Selling Products</h2>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            {stats.topProducts.map((p,i)=>(
              <div key={i} style={{
                display:'flex',alignItems:'center',gap:14,padding:'12px 16px',
                background:i===0?'linear-gradient(135deg,rgba(217,119,6,0.07),rgba(146,64,14,0.03))':'rgba(253,246,236,0.5)',
                borderRadius:12,border:'1px solid rgba(237,217,176,0.4)',
                transition:'all 0.2s ease',
              }}
              onMouseEnter={e=>{e.currentTarget.style.transform='translateX(4px)'; e.currentTarget.style.borderColor='rgba(217,119,6,0.3)'}}
              onMouseLeave={e=>{e.currentTarget.style.transform=''; e.currentTarget.style.borderColor='rgba(237,217,176,0.4)'}}
              >
                <span style={{
                  width:30,height:30,borderRadius:'50%',
                  background:i===0?'linear-gradient(135deg,#D97706,#92400E)':i===1?'linear-gradient(135deg,#78350F,#6B4C2A)':'linear-gradient(135deg,#C2856A,#A06B50)',
                  color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',
                  fontSize:12,fontWeight:800,flexShrink:0,
                  boxShadow:i===0?'0 2px 8px rgba(217,119,6,0.3)':'none',
                }}>{i+1}</span>
                <span style={{flex:1,fontWeight:600,fontSize:14,color:'#2C1A0E'}}>{p.productName}</span>
                <span style={{fontSize:12,color:'#7C6352',fontWeight:500}}>{p.quantitySold} sold</span>
                <span style={{fontWeight:700,color:'#D97706',fontSize:14,fontFamily:"'Playfair Display',Georgia,serif"}}>{inr(p.revenue)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Month summary banner */}
      <div style={{
        background:'linear-gradient(135deg,#2C1A0E,#3D2314,#6B4C2A)',
        borderRadius:18, padding:'26px 30px',
        boxShadow:'0 8px 32px rgba(44,26,14,0.3)',
        position:'relative', overflow:'hidden',
      }}>
        {/* Decorative orb */}
        <div style={{ position:'absolute', top:-40, right:-40, width:160, height:160, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.15), transparent 70%)', pointerEvents:'none' }} />
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:16,position:'relative'}}>
          <div>
            <p style={{fontSize:11,color:'rgba(237,217,176,0.45)',marginBottom:8,fontWeight:800,letterSpacing:'0.08em',textTransform:'uppercase'}}>📅 Month-to-Date Revenue</p>
            <p style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:36,fontWeight:800,color:'#FDF6EC'}}>{inr(stats?.monthRevenue)}</p>
          </div>
          <div style={{textAlign:'right'}}>
            <p style={{fontSize:11,color:'rgba(237,217,176,0.45)',marginBottom:8,fontWeight:800,letterSpacing:'0.08em',textTransform:'uppercase'}}>This Week</p>
            <p style={{fontFamily:"'Playfair Display',Georgia,serif",fontSize:28,fontWeight:800,color:'#F59E0B'}}>{inr(stats?.weekRevenue)}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
