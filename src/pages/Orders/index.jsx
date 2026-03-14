import { useState, useEffect } from 'react'
import { getRecentOrders, getOrdersByStatus } from '../../api/orderService.js'
import { showToast } from '../../components/common/Toast.jsx'
import { FullPageSpinner } from '../../components/common/Spinner.jsx'
import Badge from '../../components/common/Badge.jsx'
import Modal from '../../components/common/Modal.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'
import Button from '../../components/common/Button.jsx'
import { inr, fmtDate, fmtTime, ORDER_STATUS } from '../../utils/constants.js'

export default function Orders() {
  const [orders,  setOrders]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('ALL')
  const [selected,setSelected]= useState(null)

  async function load(status) {
    setLoading(true)
    try {
      const r = status==='ALL' ? await getRecentOrders() : await getOrdersByStatus(status)
      setOrders(r.data.data||[])
    } catch { showToast('Failed to load orders','error') }
    finally { setLoading(false) }
  }

  useEffect(()=>{ load(filter) },[filter])

  const TABS = ['ALL',...ORDER_STATUS]

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-header-icon">📋</div>
          <div>
            <h1 className="page-title">Order History</h1>
            <p className="page-subtitle">Browse and review all bakery orders</p>
          </div>
        </div>
        <div className="page-actions">
          <Button size="sm" variant="secondary" onClick={()=>load(filter)}>↻ Refresh</Button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="filter-chips" style={{ marginBottom:24 }}>
        {TABS.map(t=>(
          <button key={t} onClick={()=>setFilter(t)}
            className={`filter-chip${filter===t?' active':''}`}>{t}</button>
        ))}
      </div>

      {/* Table */}
      {loading ? <FullPageSpinner /> : orders.length===0 ? (
        <EmptyState icon="📋" title="No orders found" description="Try a different status filter" />
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {['Order #','Customer','Items','Total','Payment','Status','Time',''].map(h=>(
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(o=>(
                <tr key={o.id} onClick={()=>setSelected(o)} style={{ cursor:'pointer' }}>
                  <td style={{ fontFamily:"'Playfair Display',Georgia,serif", fontWeight:700, fontSize:13, color:'#2C1A0E' }}>{o.orderNumber}</td>
                  <td style={{ fontSize:13, color:'#3B1F0C', fontWeight:500 }}>{o.customerName||'Walk-in'}</td>
                  <td style={{ fontSize:13, color:'#7C6352' }}>{o.items?.length||0} item{o.items?.length!==1?'s':''}</td>
                  <td style={{ fontWeight:700, color:'#D97706', fontSize:14, fontFamily:"'Playfair Display',Georgia,serif" }}>{inr(o.totalAmount)}</td>
                  <td><Badge color="amber">{o.paymentMethod}</Badge></td>
                  <td><Badge status={o.status}>{o.status}</Badge></td>
                  <td style={{ fontSize:12, color:'#7C6352' }}>
                    <div>{fmtDate(o.createdAt)}</div>
                    <div style={{ opacity:0.7, marginTop:1 }}>{fmtTime(o.createdAt)}</div>
                  </td>
                  <td>
                    <span style={{ fontSize:18, color:'#D97706', transition:'transform 0.15s', display:'inline-block' }}>›</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order detail modal */}
      <Modal open={!!selected} onClose={()=>setSelected(null)} title={`Order — ${selected?.orderNumber}`} width={540}>
        {selected && (
          <div style={{ display:'flex', flexDirection:'column', gap:20 }}>
            {/* Status + payment row */}
            <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
              <Badge status={selected.status}>{selected.status}</Badge>
              <Badge color="blue">{selected.paymentMethod}</Badge>
              <Badge color="gray">{selected.paymentStatus}</Badge>
            </div>

            {/* Customer info */}
            <div style={{
              background:'linear-gradient(135deg,rgba(217,119,6,0.05),rgba(146,64,14,0.03))',
              borderRadius:14, padding:18, border:'1px solid rgba(217,119,6,0.12)',
            }}>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, fontSize:13 }}>
                {[
                  ['Customer', selected.customerName||'Walk-in'],
                  ['Phone',    selected.customerPhone||'—'],
                  ['Cashier',  selected.cashierName||'—'],
                  ['Date',     fmtDate(selected.createdAt)+' '+fmtTime(selected.createdAt)],
                ].map(([l,v])=>(
                  <div key={l}>
                    <p style={{ fontSize:10, fontWeight:700, color:'#7C6352', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:4 }}>{l}</p>
                    <p style={{ fontWeight:600, color:'#2C1A0E' }}>{v}</p>
                  </div>
                ))}
              </div>
              {selected.notes && <div style={{ marginTop:12, fontSize:12, color:'#92400E', background:'rgba(217,119,6,0.08)', padding:'7px 12px', borderRadius:8 }}>📝 {selected.notes}</div>}
            </div>

            {/* Items */}
            <div>
              <p style={{ fontSize:10, fontWeight:800, color:'#7C6352', textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:12 }}>Items Ordered</p>
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                {selected.items?.map((item,i)=>(
                  <div key={i} style={{
                    display:'flex', justifyContent:'space-between',
                    padding:'10px 14px',
                    background:'rgba(253,246,236,0.7)',
                    borderRadius:10, border:'1px solid rgba(237,217,176,0.4)',
                    fontSize:13, transition:'all 0.15s',
                  }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor='rgba(217,119,6,0.3)'}
                  onMouseLeave={e=>e.currentTarget.style.borderColor='rgba(237,217,176,0.4)'}
                  >
                    <span style={{ fontWeight:600, color:'#2C1A0E' }}>{item.productName} <span style={{ color:'#7C6352', fontWeight:400 }}>× {item.quantity}</span></span>
                    <span style={{ fontWeight:700, color:'#D97706' }}>{inr(item.lineTotal)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div style={{
              background:'linear-gradient(135deg,#2C1A0E,#3D2314)',
              borderRadius:14, padding:18, position:'relative', overflow:'hidden',
            }}>
              {/* Decorative orb */}
              <div style={{ position:'absolute', top:-30, right:-30, width:100, height:100, borderRadius:'50%', background:'radial-gradient(circle, rgba(217,119,6,0.12), transparent 70%)', pointerEvents:'none' }} />
              {[
                ['Subtotal',   inr(selected.subtotal)],
                ...(Number(selected.discountAmount)>0?[['Discount',`− ${inr(selected.discountAmount)}`]]:[]),
                ['GST (5%)',   inr(selected.taxAmount)],
              ].map(([l,v])=>(
                <div key={l} style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'rgba(237,217,176,0.55)', marginBottom:8, position:'relative' }}>
                  <span>{l}</span><span>{v}</span>
                </div>
              ))}
              <div style={{
                display:'flex', justifyContent:'space-between',
                fontFamily:"'Playfair Display',Georgia,serif",
                fontSize:18, fontWeight:800,
                borderTop:'1px solid rgba(237,217,176,0.15)',
                paddingTop:12, marginTop:6, position:'relative',
              }}>
                <span style={{ color:'#FDF6EC' }}>Total Paid</span>
                <span style={{ color:'#F59E0B' }}>{inr(selected.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
