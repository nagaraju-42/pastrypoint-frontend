import { useState, useEffect, useCallback } from 'react'
import { getKitchenOrders, updateOrderStatus } from '../../api/orderService.js'
import { showToast } from '../../components/common/Toast.jsx'
import { FullPageSpinner } from '../../components/common/Spinner.jsx'
import Button from '../../components/common/Button.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import { minutesSince, fmtTime } from '../../utils/constants.js'

const COLS = [
  { status:'PENDING',   label:'Incoming',  emoji:'🔔', next:'PREPARING', nextLabel:'Start Cooking', color:'#F59E0B', border:'rgba(245,158,11,0.3)', bg:'linear-gradient(135deg,rgba(254,243,199,0.85),rgba(253,246,236,0.92))' },
  { status:'PREPARING', label:'In Kitchen', emoji:'👨‍🍳', next:'READY',    nextLabel:'Mark Ready',    color:'#3B82F6', border:'rgba(59,130,246,0.3)', bg:'linear-gradient(135deg,rgba(219,234,254,0.85),rgba(239,246,255,0.92))' },
  { status:'READY',     label:'Ready!',    emoji:'✅', next:'COMPLETED', nextLabel:'Order Collected',color:'#10B981', border:'rgba(16,185,129,0.3)', bg:'linear-gradient(135deg,rgba(209,250,229,0.85),rgba(240,253,244,0.92))' },
]

export default function Kitchen() {
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)
  const [tick, setTick] = useState(0)

  const load = useCallback(async (silent=false) => {
    if (!silent) setLoading(true)
    try { const r = await getKitchenOrders(); setOrders(r.data.data||[]) }
    catch { if (!silent) showToast('Failed to load orders','error') }
    finally { setLoading(false) }
  },[])

  useEffect(()=>{
    load()
    const t1 = setInterval(()=>load(true), 30000)
    const t2 = setInterval(()=>setTick(v=>v+1), 60000)
    return ()=>{ clearInterval(t1); clearInterval(t2) }
  },[load])

  async function advance(id, status) {
    setUpdating(id)
    try { await updateOrderStatus(id,status); showToast(`Moved to ${status}`); await load(true) }
    catch(e){ showToast(e.response?.data?.error||'Failed','error') }
    finally { setUpdating(null) }
  }
  async function cancel(id) {
    if (!window.confirm('Cancel this order?')) return
    setUpdating(id)
    try { await updateOrderStatus(id,'CANCELLED'); showToast('Order cancelled'); await load(true) }
    catch { showToast('Failed to cancel','error') }
    finally { setUpdating(null) }
  }

  if (loading) return <FullPageSpinner />

  return (
    <div style={{ height:'100vh', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      {/* Header */}
      <div style={{
        padding:'16px 28px',
        background:'linear-gradient(135deg,rgba(44,26,14,0.97),rgba(61,35,20,0.97))',
        backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
        display:'flex', alignItems:'center', gap:14, flexShrink:0,
        boxShadow:'0 4px 20px rgba(0,0,0,0.3)',
        position:'relative', overflow:'hidden',
      }}>
        {/* Decorative glow */}
        <div style={{ position:'absolute', top:-30, right:100, width:120, height:120, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.1), transparent 70%)', pointerEvents:'none' }} />
        <div style={{ fontSize:28, position:'relative' }}>👨‍🍳</div>
        <div style={{ flex:1, position:'relative' }}>
          <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:22, fontWeight:800, color:'#FDF6EC' }}>Kitchen Display</h1>
          <p style={{ fontSize:11, color:'rgba(237,217,176,0.45)' }}>Auto-refreshes every 30s · {orders.length} active orders</p>
        </div>
        <Button variant="secondary" size="sm" onClick={()=>load()} style={{ background:'rgba(237,217,176,0.08)', border:'1px solid rgba(237,217,176,0.15)', color:'#EDD9B0' }}>↻ Refresh</Button>
      </div>

      {/* KDS columns */}
      <div style={{ flex:1, display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:2, background:'rgba(92,46,14,0.1)', overflow:'hidden' }}>
        {COLS.map(col=>{
          const rows = orders.filter(o=>o.status===col.status).sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt))
          return (
            <div key={col.status} style={{ background:col.bg, display:'flex', flexDirection:'column', overflow:'hidden' }}>
              {/* Column header */}
              <div style={{
                padding:'14px 20px',
                background:'rgba(255,255,255,0.88)',
                backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
                borderBottom:`3px solid ${col.color}`,
                display:'flex', justifyContent:'space-between', alignItems:'center',
                flexShrink:0,
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <span style={{ fontSize:20 }}>{col.emoji}</span>
                  <span style={{ fontFamily:"'Playfair Display',Georgia,serif", fontWeight:700, fontSize:16, color:'#2C1A0E' }}>{col.label}</span>
                </div>
                <div style={{
                  background:`linear-gradient(135deg,${col.color},${col.color}cc)`,
                  color:'#fff', borderRadius:20, padding:'3px 14px',
                  fontSize:13, fontWeight:800,
                  boxShadow:`0 2px 10px ${col.color}33`,
                }}>{rows.length}</div>
              </div>

              {/* Order cards */}
              <div style={{ flex:1, overflowY:'auto', padding:14, display:'flex', flexDirection:'column', gap:12 }}>
                {rows.length===0 ? <EmptyState icon="✨" title="All clear!" description="No orders here" /> :
                  rows.map(order=>{
                    const mins = minutesSince(order.createdAt)
                    const urgent = mins>=15
                    return (
                      <div key={order.id} className="fade-in" style={{
                        background:'rgba(255,255,255,0.9)',
                        backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
                        borderRadius:16, padding:18,
                        border:`2px solid ${urgent?'#EF4444':col.color}`,
                        boxShadow: urgent ? '0 0 0 3px rgba(239,68,68,0.12), 0 4px 16px rgba(239,68,68,0.1)' : `0 4px 16px ${col.color}18`,
                        animation: urgent ? 'pulse 2s ease-in-out infinite' : 'none',
                      }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:12 }}>
                          <div>
                            <p style={{ fontFamily:"'Playfair Display',Georgia,serif", fontWeight:800, fontSize:15, color:'#2C1A0E' }}>{order.orderNumber}</p>
                            <p style={{ fontSize:12, color:'#7C6352', marginTop:3 }}>{order.customerName||'Walk-in'}</p>
                          </div>
                          <div style={{ textAlign:'right' }}>
                            <p style={{ fontSize:13, fontWeight: urgent?800:500, color: urgent?'#EF4444':'#7C6352' }}>
                              {urgent?'🔥 ':'🕐 '}{mins}m
                            </p>
                            <p style={{ fontSize:10, color:'#7C6352', marginTop:2 }}>{fmtTime(order.createdAt)}</p>
                          </div>
                        </div>

                        <div style={{ borderTop:'1px solid rgba(237,217,176,0.4)', paddingTop:10, marginBottom:12 }}>
                          {order.items?.map((item,i)=>(
                            <div key={i} style={{ display:'flex', justifyContent:'space-between', fontSize:13, padding:'3px 0' }}>
                              <span style={{ fontWeight:600, color:'#3B1F0C' }}>{item.productName}</span>
                              <span style={{
                                background:`${col.color}18`, padding:'1px 10px',
                                borderRadius:8, fontWeight:800, fontSize:12, color:col.color,
                              }}>×{item.quantity}</span>
                            </div>
                          ))}
                          {order.notes && (
                            <div style={{
                              marginTop:8, fontSize:11, color:'#92400E',
                              background:'rgba(217,119,6,0.08)', padding:'6px 10px',
                              borderRadius:8, border:'1px solid rgba(217,119,6,0.15)',
                            }}>
                              📝 {order.notes}
                            </div>
                          )}
                        </div>

                        <div style={{ display:'flex', gap:6 }}>
                          <Button size="sm" loading={updating===order.id} onClick={()=>advance(order.id,col.next)} style={{ flex:1, justifyContent:'center', fontSize:11 }}>
                            {col.nextLabel}
                          </Button>
                          {col.status==='PENDING' && (
                            <Button size="sm" variant="danger" loading={updating===order.id} onClick={()=>cancel(order.id)} style={{ fontSize:11 }}>✕</Button>
                          )}
                        </div>
                      </div>
                    )
                  })
                }
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
