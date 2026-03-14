import { useState, useEffect, useCallback } from 'react'
import {
  getProducts, createProduct, updateProduct,
  updateStock, deleteProduct,
} from '../../api/productService.js'
import { PRODUCT_CATEGORIES, CATEGORY_EMOJI, inr } from '../../utils/constants.js'
import { showToast } from '../../components/common/Toast.jsx'
import { FullPageSpinner } from '../../components/common/Spinner.jsx'
import Button    from '../../components/common/Button.jsx'
import Input     from '../../components/common/Input.jsx'
import Select    from '../../components/common/Select.jsx'
import Modal     from '../../components/common/Modal.jsx'
import Badge     from '../../components/common/Badge.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'

const BLANK = { name: '', description: '', price: '', category: 'BREAD', stockQuantity: '', imageUrl: '', available: true }

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [catFilter,setCatFilter]= useState('ALL')
  const [showForm, setShowForm] = useState(false)
  const [showStock,setShowStock]= useState(false)
  const [editing,  setEditing]  = useState(null)
  const [stockTarget, setStockTarget] = useState(null)
  const [form,     setForm]     = useState(BLANK)
  const [addQty,   setAddQty]   = useState('')
  const [saving,   setSaving]   = useState(false)
  const [errors,   setErrors]   = useState({})

  const setF = f => e => setForm(p => ({ ...p, [f]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (search)              params.search   = search
      if (catFilter !== 'ALL') params.category = catFilter
      const r = await getProducts(params)
      setProducts(r.data.data || [])
    } catch { showToast('Failed to load products', 'error') }
    finally  { setLoading(false) }
  }, [search, catFilter])

  useEffect(() => { load() }, [load])

  function openAdd()  { setEditing(null); setForm(BLANK); setErrors({}); setShowForm(true) }
  function openEdit(p){ setEditing(p); setForm({ name: p.name, description: p.description || '', price: p.price, category: p.category, stockQuantity: p.stockQuantity, imageUrl: p.imageUrl || '', available: p.available }); setErrors({}); setShowForm(true) }
  function openStock(p){ setStockTarget(p); setAddQty(''); setShowStock(true) }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name  = 'Required'
    if (!form.price)       e.price = 'Required'
    if (Number(form.price) <= 0) e.price = 'Must be > 0'
    setErrors(e)
    return !Object.keys(e).length
  }

  async function save() {
    if (!validate()) return
    setSaving(true)
    const payload = {
      name:          form.name.trim(),
      description:   form.description.trim() || null,
      price:         Number(form.price),
      category:      form.category,
      stockQuantity: Number(form.stockQuantity) || 0,
      imageUrl:      form.imageUrl.trim() || null,
      available:     form.available,
    }
    try {
      if (editing) {
        await updateProduct(editing.id, payload)
        showToast('Product updated')
      } else {
        await createProduct(payload)
        showToast('Product created')
      }
      await load(); setShowForm(false)
    } catch (e) { showToast(e.response?.data?.error || 'Save failed', 'error') }
    finally { setSaving(false) }
  }

  async function addStock() {
    if (!addQty || Number(addQty) === 0) return
    setSaving(true)
    try {
      await updateStock(stockTarget.id, Number(addQty))
      showToast('Stock updated')
      await load(); setShowStock(false)
    } catch (e) { showToast(e.response?.data?.error || 'Failed', 'error') }
    finally { setSaving(false) }
  }

  async function del(p) {
    if (!window.confirm(`Delete "${p.name}"?`)) return
    try { await deleteProduct(p.id); showToast('Product removed'); await load() }
    catch (e) { showToast(e.response?.data?.error || 'Delete failed', 'error') }
  }

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-header-icon">🧁</div>
          <div>
            <h1 className="page-title">Products</h1>
            <p className="page-subtitle">Manage your menu</p>
          </div>
        </div>
        <div className="page-actions">
          <Button variant="secondary" size="sm" onClick={load}>↻ Refresh</Button>
          <Button size="sm" onClick={openAdd}>+ Add Product</Button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display:'flex', gap:14, marginBottom:22, flexWrap:'wrap', alignItems:'center' }}>
        <div style={{ position:'relative' }}>
          <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:13, pointerEvents:'none' }}>🔍</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search products…"
            style={{
              padding:'9px 16px 9px 36px', border:'1.5px solid #E8D5B7', borderRadius:12,
              fontSize:13, width:240, outline:'none',
              background:'rgba(255,255,255,0.85)',
              transition:'all 0.2s ease',
            }}
            onFocus={e  => {e.target.style.borderColor='#D97706'; e.target.style.boxShadow='0 0 0 3px rgba(217,119,6,0.12)'}}
            onBlur={e   => {e.target.style.borderColor='#E8D5B7'; e.target.style.boxShadow='none'}}
          />
        </div>
        <div className="filter-chips">
          {['ALL', ...PRODUCT_CATEGORIES].map(c => (
            <button key={c} onClick={() => setCatFilter(c)}
              className={`filter-chip${catFilter===c?' active':''}`}>
              {c !== 'ALL' && CATEGORY_EMOJI[c] + ' '}{c}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? <FullPageSpinner /> : products.length === 0 ? (
        <EmptyState icon="🧁" title="No products found" description="Add your first product or change the filter" action={<Button onClick={openAdd}>+ Add Product</Button>} />
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {['Product','Category','Price','Stock','Status',''].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ cursor:'default' }}>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <span style={{ fontSize:24, filter:'drop-shadow(0 2px 4px rgba(0,0,0,0.06))' }}>{CATEGORY_EMOJI[p.category] || '🛒'}</span>
                      <div>
                        <p style={{ fontWeight:600, fontSize:14, color:'#2C1A0E' }}>{p.name}</p>
                        {p.description && <p style={{ fontSize:11, color:'#7C6352', marginTop:2 }}>{p.description.slice(0, 50)}{p.description.length > 50 ? '…' : ''}</p>}
                      </div>
                    </div>
                  </td>
                  <td><Badge color="amber">{p.category}</Badge></td>
                  <td style={{ fontSize:14, fontWeight:700, color:'#D97706', fontFamily:"'Playfair Display',Georgia,serif" }}>{inr(p.price)}</td>
                  <td style={{ fontSize:14, fontWeight: p.stockQuantity < 5 ? 700 : 400, color: p.stockQuantity < 5 ? '#dc2626' : '#2C1A0E' }}>
                    {p.stockQuantity}
                    {p.stockQuantity < 5 && <span style={{ fontSize:10, marginLeft:4 }}>⚠️</span>}
                  </td>
                  <td><Badge color={p.available ? 'green' : 'gray'}>{p.available ? 'Available' : 'Unavailable'}</Badge></td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <Button size="sm" variant="outline"    onClick={() => openStock(p)} style={{ fontSize:11 }}>+ Stock</Button>
                      <Button size="sm" variant="secondary"  onClick={() => openEdit(p)}>✏️</Button>
                      <Button size="sm" variant="danger"     onClick={() => del(p)}>🗑</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? `Edit — ${editing.name}` : 'Add Product'} width={500}>
        <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
          <Input label="Product Name" placeholder="e.g. Butter Croissant" value={form.name} onChange={setF('name')} error={errors.name} autoFocus />
          <Input label="Description (optional)" placeholder="A flaky, buttery classic…" value={form.description} onChange={setF('description')} />
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <Input label="Price (₹)" type="number" min="0.01" step="0.01" placeholder="0.00" value={form.price} onChange={setF('price')} error={errors.price} />
            <Input label="Stock Quantity" type="number" min="0" placeholder="0" value={form.stockQuantity} onChange={setF('stockQuantity')} />
          </div>
          <Select label="Category" value={form.category} onChange={setF('category')}>
            {PRODUCT_CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_EMOJI[c]} {c}</option>)}
          </Select>
          <Input label="Image URL (optional)" placeholder="https://…" value={form.imageUrl} onChange={setF('imageUrl')} />
          <label style={{
            display:'flex', alignItems:'center', gap:10, cursor:'pointer', fontSize:14,
            padding:'8px 12px', borderRadius:10, background:'rgba(255,255,255,0.6)',
            border:'1px solid rgba(237,217,176,0.4)', transition:'all 0.15s',
          }}>
            <input type="checkbox" checked={form.available} onChange={setF('available')} style={{ width:16, height:16, cursor:'pointer', accentColor:'#D97706' }} />
            <span style={{color:'#2C1A0E', fontWeight:500}}>Available for sale</span>
          </label>
          <div style={{ display:'flex', gap:10, justifyContent:'flex-end', paddingTop:4 }}>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button loading={saving} onClick={save}>{editing ? 'Save Changes' : 'Add Product'}</Button>
          </div>
        </div>
      </Modal>

      {/* Update Stock Modal */}
      <Modal open={showStock} onClose={() => setShowStock(false)} title={`Update Stock — ${stockTarget?.name}`} width={380}>
        {stockTarget && (
          <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
            <div style={{
              background:'linear-gradient(135deg,rgba(217,119,6,0.05),rgba(253,246,236,0.8))',
              borderRadius:12, padding:16, fontSize:13,
              border:'1px solid rgba(217,119,6,0.12)',
            }}>
              Current stock: <strong style={{color:'#2C1A0E'}}>{stockTarget.stockQuantity} units</strong>
            </div>
            <Input
              label="Quantity to Add (use negative to reduce)"
              type="number" placeholder="e.g. 50 or -5"
              value={addQty} onChange={e => setAddQty(e.target.value)} autoFocus
            />
            {addQty && (
              <p style={{ fontSize:13, color:'#059669', fontWeight:600 }}>
                New stock: {stockTarget.stockQuantity + Number(addQty)} units
              </p>
            )}
            <div style={{ display:'flex', gap:10, justifyContent:'flex-end' }}>
              <Button variant="secondary" onClick={() => setShowStock(false)}>Cancel</Button>
              <Button loading={saving} onClick={addStock} disabled={!addQty}>Update Stock</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
