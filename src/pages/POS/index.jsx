import { useState, useEffect, useMemo } from 'react'
import { getProducts } from '../../api/productService.js'
import { createOrder  } from '../../api/orderService.js'
import { useCart      } from '../../context/CartContext.jsx'
import { showToast    } from '../../components/common/Toast.jsx'
import { PRODUCT_CATEGORIES, CATEGORY_EMOJI, PAYMENT_METHODS, inr } from '../../utils/constants.js'
import Button     from '../../components/common/Button.jsx'
import Input      from '../../components/common/Input.jsx'
import Select     from '../../components/common/Select.jsx'
import Modal      from '../../components/common/Modal.jsx'
import Badge      from '../../components/common/Badge.jsx'
import Spinner    from '../../components/common/Spinner.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'

export default function POS() {
  const [products, setProducts]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [activeCat, setActiveCat] = useState('ALL')
  const [search, setSearch]       = useState('')
  const [placing, setPlacing]     = useState(false)
  const [receipt, setReceipt]     = useState(null)

  const { items, subtotal, discountAmt, taxAmt, total, count, discountPercent, paymentMethod, customerName, customerPhone, notes, addItem, removeItem, setQty, clearCart, set } = useCart()

  useEffect(()=>{
    getProducts()
      .then(r=>setProducts(r.data.data||[]))
      .catch(()=>showToast('Failed to load products','error'))
      .finally(()=>setLoading(false))
  },[])

  const filtered = useMemo(()=>products.filter(p=>
    p.available &&
    (activeCat==='ALL'||p.category===activeCat) &&
    (!search||p.name.toLowerCase().includes(search.toLowerCase()))
  ),[products,activeCat,search])

  async function placeOrder() {
    if (!items.length) { showToast('Cart is empty','error'); return }
    setPlacing(true)
    try {
      const { data } = await createOrder({
        customerName: customerName||'Walk-in Customer',
        customerPhone: customerPhone||null,
        paymentMethod, notes:notes||null,
        discountPercent: discountPercent||0,
        items: items.map(i=>({ productId:i.productId, quantity:i.quantity, specialInstructions:i.specialInstructions||null })),
      })
      setReceipt(data.data)
      clearCart()
      showToast(`Order ${data.data.orderNumber} placed! 🎉`)
    } catch(e) { showToast(e.response?.data?.error||'Failed to place order','error') }
    finally { setPlacing(false) }
  }

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>

      {/* Products panel */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Top bar */}
        <div style={{
          padding:'18px 26px 0',
          background:'rgba(255,255,255,0.88)',
          backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
          borderBottom:'1px solid rgba(237,217,176,0.5)',
          flexShrink:0,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, flex:1 }}>
              <div style={{
                width:40, height:40, borderRadius:12,
                background:'linear-gradient(135deg,#D97706,#92400E)',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:20, flexShrink:0,
                boxShadow:'0 4px 12px rgba(217,119,6,0.3)',
              }}>🛒</div>
              <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:24, fontWeight:800, color:'#2C1A0E' }}>Point of Sale</h1>
            </div>
            <div style={{ position:'relative' }}>
              <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:14, pointerEvents:'none', zIndex:1 }}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" style={{
                padding:'9px 16px 9px 36px', border:'1.5px solid #E8D5B7', borderRadius:12,
                fontSize:13, width:260, outline:'none',
                background:'rgba(255,255,255,0.8)',
                transition:'all 0.2s ease',
              }}
                onFocus={e=>{e.target.style.borderColor='#D97706'; e.target.style.boxShadow='0 0 0 3px rgba(217,119,6,0.12)'}}
                onBlur={e=>{e.target.style.borderColor='#E8D5B7'; e.target.style.boxShadow='none'}} />
            </div>
          </div>
          <div className="filter-chips" style={{ paddingBottom:16 }}>
            {['ALL',...PRODUCT_CATEGORIES].map(cat=>(
              <button key={cat} onClick={()=>setActiveCat(cat)}
                className={`filter-chip${activeCat===cat?' active':''}`}>
                {cat!=='ALL'&&CATEGORY_EMOJI[cat]+' '}{cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        <div style={{ flex:1, overflowY:'auto', padding:20 }}>
          {loading ? <div style={{display:'flex',justifyContent:'center',paddingTop:60}}><Spinner size={40}/></div>
          : filtered.length===0 ? <EmptyState icon="🥐" title="No products found" description="Try a different category" />
          : (
            <div className="stagger" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(155px,1fr))', gap:14 }}>
              {filtered.map(product=>{
                const inCart = items.find(i=>i.productId===product.id)
                return (
                  <div key={product.id} onClick={()=>addItem(product)} className="fade-up" style={{
                    background: inCart?'rgba(255,255,255,0.95)':'rgba(255,255,255,0.72)',
                    backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
                    borderRadius:16, padding:16, cursor:'pointer', position:'relative',
                    border:`2px solid ${inCart?'#D97706':'rgba(237,217,176,0.5)'}`,
                    boxShadow: inCart?'0 0 0 3px rgba(217,119,6,0.12), 0 4px 16px rgba(92,46,14,0.1)':'0 2px 8px rgba(92,46,14,0.06)',
                    transition:'all 0.22s cubic-bezier(.4,0,.2,1)',
                  }}
                  onMouseEnter={e=>{
                    if(!inCart){
                      e.currentTarget.style.transform='translateY(-3px)'
                      e.currentTarget.style.boxShadow='0 8px 24px rgba(92,46,14,0.12)'
                      e.currentTarget.style.borderColor='rgba(217,119,6,0.4)'
                    }
                  }}
                  onMouseLeave={e=>{
                    if(!inCart){
                      e.currentTarget.style.transform=''
                      e.currentTarget.style.boxShadow='0 2px 8px rgba(92,46,14,0.06)'
                      e.currentTarget.style.borderColor='rgba(237,217,176,0.5)'
                    }
                  }}>
                    <div style={{ fontSize:36, textAlign:'center', marginBottom:10, filter:'drop-shadow(0 2px 6px rgba(0,0,0,0.08))' }}>{CATEGORY_EMOJI[product.category]||'🛒'}</div>
                    <p style={{ fontSize:13, fontWeight:700, marginBottom:5, lineHeight:1.3, color:'#2C1A0E' }}>{product.name}</p>
                    <p style={{ fontSize:15, fontWeight:800, color:'#D97706', fontFamily:"'Playfair Display',Georgia,serif" }}>{inr(product.price)}</p>
                    {product.stockQuantity!=null&&product.stockQuantity<5&&<p style={{fontSize:10,color:'#EF4444',marginTop:4,fontWeight:600}}>Only {product.stockQuantity} left</p>}
                    {inCart&&<div style={{
                      position:'absolute', top:8, right:8,
                      background:'linear-gradient(135deg,#D97706,#92400E)',
                      color:'#fff', borderRadius:'50%', width:24, height:24,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:11, fontWeight:800,
                      boxShadow:'0 2px 8px rgba(217,119,6,0.4)',
                      animation:'scaleIn 0.2s ease',
                    }}>{inCart.quantity}</div>}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Cart sidebar */}
      <div style={{
        width:360, background:'rgba(253,246,236,0.97)',
        borderLeft:'1px solid rgba(237,217,176,0.5)',
        display:'flex', flexDirection:'column', height:'100vh',
        backdropFilter:'blur(16px)', WebkitBackdropFilter:'blur(16px)',
      }}>
        <div style={{
          padding:'18px 22px', borderBottom:'1px solid rgba(237,217,176,0.5)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          background:'rgba(255,255,255,0.5)',
        }}>
          <h2 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:19, fontWeight:800, color:'#2C1A0E' }}>
            Cart {count>0&&<span style={{fontSize:14,color:'#D97706',fontWeight:700}}>({count})</span>}
          </h2>
          {items.length>0&&<button onClick={clearCart} style={{
            fontSize:12,color:'#EF4444',background:'none',border:'none',
            cursor:'pointer',fontWeight:700,
            transition:'opacity 0.15s',
          }}
          onMouseEnter={e=>e.currentTarget.style.opacity='0.7'}
          onMouseLeave={e=>e.currentTarget.style.opacity='1'}
          >Clear All</button>}
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:18 }}>
          {items.length===0 ? <EmptyState icon="🛒" title="Cart is empty" description="Tap any product to add it" /> : (
            <>
              {items.map(item=>(
                <div key={item.productId} style={{
                  display:'flex', alignItems:'center', gap:10,
                  paddingBottom:14, marginBottom:14,
                  borderBottom:'1px solid rgba(237,217,176,0.35)',
                  animation:'slideUp 0.2s ease',
                }}>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:13, fontWeight:700, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', color:'#2C1A0E' }}>{item.name}</p>
                    <p style={{ fontSize:12, color:'#D97706', fontWeight:700, fontFamily:"'Playfair Display',Georgia,serif" }}>{inr(item.price)}</p>
                  </div>
                  <div style={{ display:'flex', alignItems:'center', gap:5 }}>
                    <button onClick={()=>setQty(item.productId,item.quantity-1)} style={{
                      width:28,height:28,borderRadius:8,
                      border:'1.5px solid #E8D5B7',background:'rgba(255,255,255,0.85)',
                      cursor:'pointer',fontSize:15,fontWeight:800,color:'#2C1A0E',
                      display:'flex',alignItems:'center',justifyContent:'center',
                      transition:'all 0.15s',
                    }}
                    onMouseEnter={e=>e.currentTarget.style.borderColor='#D97706'}
                    onMouseLeave={e=>e.currentTarget.style.borderColor='#E8D5B7'}
                    >−</button>
                    <span style={{ fontSize:14,fontWeight:800,minWidth:24,textAlign:'center',color:'#2C1A0E',fontFamily:"'Playfair Display',Georgia,serif" }}>{item.quantity}</span>
                    <button onClick={()=>setQty(item.productId,item.quantity+1)} style={{
                      width:28,height:28,borderRadius:8,
                      border:'none',background:'linear-gradient(135deg,#D97706,#92400E)',
                      color:'#fff',cursor:'pointer',fontSize:15,fontWeight:800,
                      display:'flex',alignItems:'center',justifyContent:'center',
                      transition:'all 0.15s',
                    }}
                    onMouseEnter={e=>e.currentTarget.style.filter='brightness(1.1)'}
                    onMouseLeave={e=>e.currentTarget.style.filter=''}
                    >+</button>
                    <button onClick={()=>removeItem(item.productId)} style={{
                      width:28,height:28,border:'none',background:'none',
                      color:'#EF4444',cursor:'pointer',fontSize:15,
                      display:'flex',alignItems:'center',justifyContent:'center',
                      transition:'all 0.15s',borderRadius:6,
                    }}
                    onMouseEnter={e=>e.currentTarget.style.background='rgba(239,68,68,0.08)'}
                    onMouseLeave={e=>e.currentTarget.style.background='none'}
                    >🗑</button>
                  </div>
                </div>
              ))}
              <div style={{ display:'flex', flexDirection:'column', gap:14, marginTop:4 }}>
                <Input label="Customer Name" placeholder="Walk-in Customer" value={customerName} onChange={e=>set.customerName(e.target.value)} />
                <Input label="Phone (optional)" placeholder="+91 …" value={customerPhone} onChange={e=>set.customerPhone(e.target.value)} />
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                  <Input label="Discount %" type="number" min="0" max="100" placeholder="0" value={discountPercent||''} onChange={e=>set.discountPercent(e.target.value)} />
                  <Select label="Payment" value={paymentMethod} onChange={e=>set.paymentMethod(e.target.value)}>
                    {PAYMENT_METHODS.map(m=><option key={m} value={m}>{m}</option>)}
                  </Select>
                </div>
                <Input label="Notes" placeholder="Special instructions…" value={notes} onChange={e=>set.notes(e.target.value)} />
              </div>
            </>
          )}
        </div>

        {items.length>0&&(
          <div style={{
            padding:'16px 18px', borderTop:'1px solid rgba(237,217,176,0.5)',
            background:'rgba(255,255,255,0.6)',
            backdropFilter:'blur(10px)', WebkitBackdropFilter:'blur(10px)',
          }}>
            {[['Subtotal',inr(subtotal)],...(discountPercent>0?[['Discount',`− ${inr(discountAmt)}`]]:[]),['GST (5%)',inr(taxAmt)]].map(([l,v])=>(
              <div key={l} style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'#7C6352', marginBottom:7 }}>
                <span>{l}</span><span style={{fontWeight:500}}>{v}</span>
              </div>
            ))}
            <div style={{ display:'flex', justifyContent:'space-between', borderTop:'1px solid rgba(237,217,176,0.5)', paddingTop:12, marginTop:6, marginBottom:16 }}>
              <span style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:19, fontWeight:800, color:'#2C1A0E' }}>Total</span>
              <span style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:19, fontWeight:800, color:'#D97706' }}>{inr(total)}</span>
            </div>
            <Button onClick={placeOrder} loading={placing} fullWidth size="lg">🎉 Place Order</Button>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      <Modal open={!!receipt} onClose={()=>setReceipt(null)} title="Order Confirmed! 🎉" width={440}>
        {receipt&&(
          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <div style={{ textAlign:'center', padding:'10px 0' }}>
              <div style={{ fontSize:56, marginBottom:10, animation:'bounceIn 0.5s ease' }}>✅</div>
              <p style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:24, fontWeight:800, color:'#2C1A0E' }}>{receipt.orderNumber}</p>
              <div style={{ display:'flex', gap:8, justifyContent:'center', marginTop:10 }}>
                <Badge status={receipt.status}>{receipt.status}</Badge>
                <Badge color="amber">{receipt.paymentMethod}</Badge>
              </div>
            </div>
            <div style={{
              background:'linear-gradient(135deg,rgba(217,119,6,0.05),rgba(253,246,236,0.8))',
              borderRadius:14, padding:18, border:'1px solid rgba(217,119,6,0.12)',
            }}>
              {receipt.items?.map((item,idx)=>(
                <div key={idx} style={{
                  display:'flex', justifyContent:'space-between', fontSize:13,
                  padding:'6px 0',
                  borderBottom:idx<receipt.items.length-1?'1px solid rgba(237,217,176,0.35)':'none',
                }}>
                  <span style={{ fontWeight:600 }}>{item.productName} × {item.quantity}</span>
                  <span style={{ fontWeight:700, color:'#D97706' }}>{inr(item.lineTotal)}</span>
                </div>
              ))}
              <div style={{
                display:'flex', justifyContent:'space-between',
                fontFamily:"'Playfair Display',Georgia,serif",
                fontSize:17, fontWeight:800, marginTop:14, paddingTop:10,
                borderTop:'1px solid rgba(237,217,176,0.4)',
              }}>
                <span>Total Paid</span><span style={{ color:'#D97706' }}>{inr(receipt.totalAmount)}</span>
              </div>
            </div>
            <Button onClick={()=>setReceipt(null)} fullWidth>Start New Order</Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
