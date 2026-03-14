import { useState, useEffect, useCallback } from 'react'
import {
  getAllIngredients, getLowStockIngredients,
  createIngredient, updateIngredient, restockIngredient, deleteIngredient,
} from '../../api/inventoryService.js'
import { INGREDIENT_UNITS } from '../../utils/constants.js'
import { showToast      } from '../../components/common/Toast.jsx'
import { FullPageSpinner } from '../../components/common/Spinner.jsx'
import Button    from '../../components/common/Button.jsx'
import Input     from '../../components/common/Input.jsx'
import Select    from '../../components/common/Select.jsx'
import Modal     from '../../components/common/Modal.jsx'
import Badge     from '../../components/common/Badge.jsx'
import EmptyState from '../../components/common/EmptyState.jsx'

const BLANK = { name: '', currentStock: '', minimumStock: '', unit: 'KG', costPerUnit: '' }

function stockBadge(ing) {
  if (Number(ing.currentStock) <= 0)                        return <Badge color="red" pulse>Out of Stock</Badge>
  if (Number(ing.currentStock) <= Number(ing.minimumStock)) return <Badge color="amber" pulse>Low Stock</Badge>
  if (Number(ing.currentStock) <= Number(ing.minimumStock) * 1.5) return <Badge color="purple">Running Low</Badge>
  return <Badge color="green">In Stock</Badge>
}

export default function Inventory() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [tab,     setTab]     = useState('all')
  const [showForm,    setShowForm]    = useState(false)
  const [showRestock, setShowRestock] = useState(false)
  const [editing,     setEditing]     = useState(null)
  const [target,      setTarget]      = useState(null)
  const [form,        setForm]        = useState(BLANK)
  const [restockQty,  setRestockQty]  = useState('')
  const [saving,      setSaving]      = useState(false)
  const [errors,      setErrors]      = useState({})

  const setF = f => e => setForm(p => ({ ...p, [f]: e.target.value }))

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await getAllIngredients()
      setItems(r.data.data || [])
    } catch { showToast('Failed to load inventory', 'error') }
    finally  { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  function openAdd()  { setEditing(null); setForm(BLANK); setErrors({}); setShowForm(true) }
  function openEdit(i){ setEditing(i); setForm({ name: i.name, currentStock: i.currentStock, minimumStock: i.minimumStock, unit: i.unit, costPerUnit: i.costPerUnit || '' }); setErrors({}); setShowForm(true) }
  function openRS(i)  { setTarget(i); setRestockQty(''); setShowRestock(true) }

  function validate() {
    const e = {}
    if (!form.name.trim())      e.name         = 'Required'
    if (form.currentStock === '') e.currentStock = 'Required'
    if (form.minimumStock === '') e.minimumStock = 'Required'
    setErrors(e)
    return !Object.keys(e).length
  }

  async function save() {
    if (!validate()) return
    setSaving(true)
    const payload = {
      name:         form.name.trim(),
      currentStock: Number(form.currentStock),
      minimumStock: Number(form.minimumStock),
      unit:         form.unit,
      costPerUnit:  form.costPerUnit ? Number(form.costPerUnit) : null,
    }
    try {
      if (editing) {
        await updateIngredient(editing.id, payload)
        showToast('Ingredient updated')
      } else {
        await createIngredient(payload)
        showToast('Ingredient added')
      }
      await load(); setShowForm(false)
    } catch (e) { showToast(e.response?.data?.error || 'Save failed', 'error') }
    finally { setSaving(false) }
  }

  async function restock() {
    if (!restockQty || Number(restockQty) <= 0) return
    setSaving(true)
    try {
      await restockIngredient(target.id, Number(restockQty))
      showToast('Stock updated')
      await load(); setShowRestock(false)
    } catch (e) { showToast(e.response?.data?.error || 'Restock failed', 'error') }
    finally { setSaving(false) }
  }

  async function del(item) {
    if (!window.confirm(`Delete "${item.name}"?`)) return
    try {
      await deleteIngredient(item.id)
      showToast('Ingredient removed')
      await load()
    } catch (e) { showToast(e.response?.data?.error || 'Delete failed', 'error') }
  }

  const lowItems = items.filter(i => i.lowStock)
  const rows     = tab === 'all' ? items : lowItems

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-header-icon">📦</div>
          <div>
            <h1 className="page-title">Inventory</h1>
            <p className="page-subtitle">Manage ingredient stock levels</p>
          </div>
        </div>
        <div className="page-actions">
          <Button variant="secondary" size="sm" onClick={load}>↻ Refresh</Button>
          <Button size="sm" onClick={openAdd}>+ Add Ingredient</Button>
        </div>
      </div>

      {/* Low stock alert */}
      {lowItems.length > 0 && (
        <div className="alert-banner warning">
          ⚠️ {lowItems.length} ingredient{lowItems.length !== 1 ? 's' : ''} are low or out of stock
        </div>
      )}

      {/* Tabs */}
      <div className="tab-group" style={{ marginBottom: 22 }}>
        {[['all','All Ingredients'],['low','Low Stock']].map(([t, l]) => (
          <button key={t} onClick={() => setTab(t)} className={`tab-item${tab===t?' active':''}`}>{l}</button>
        ))}
      </div>

      {/* Table */}
      {loading ? <FullPageSpinner /> : rows.length === 0 ? (
        <EmptyState icon="📦" title={tab === 'all' ? 'No ingredients yet' : 'No low stock items'} description={tab === 'all' ? 'Add your first ingredient' : 'All stock levels are healthy'} />
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                {['Ingredient','Unit','Current Stock','Min Stock','Cost/Unit','Status',''].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(ing => (
                <tr key={ing.id}>
                  <td style={{ fontWeight: 600, fontSize: 14, color:'#2C1A0E' }}>{ing.name}</td>
                  <td style={{ color: '#7C6352' }}>{ing.unit}</td>
                  <td style={{ fontSize: 14, fontWeight: 700, color: Number(ing.currentStock) <= Number(ing.minimumStock) ? '#dc2626' : '#2C1A0E' }}>
                    {Number(ing.currentStock).toFixed(2)}
                  </td>
                  <td style={{ color: '#7C6352' }}>{Number(ing.minimumStock).toFixed(2)}</td>
                  <td style={{ color: '#7C6352' }}>{ing.costPerUnit ? `₹${Number(ing.costPerUnit).toFixed(2)}` : '—'}</td>
                  <td>{stockBadge(ing)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Button size="sm" variant="outline" onClick={() => openRS(ing)} style={{ fontSize: 11 }}>+ Restock</Button>
                      <Button size="sm" variant="secondary" onClick={() => openEdit(ing)}>✏️</Button>
                      <Button size="sm" variant="danger"    onClick={() => del(ing)}>🗑</Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? `Edit — ${editing.name}` : 'Add Ingredient'} width={460}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Input label="Name" placeholder="e.g. All-Purpose Flour" value={form.name} onChange={setF('name')} error={errors.name} autoFocus />
          <Select label="Unit" value={form.unit} onChange={setF('unit')}>
            {INGREDIENT_UNITS.map(u => <option key={u} value={u}>{u}</option>)}
          </Select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input label="Current Stock" type="number" min="0" step="0.01" placeholder="0" value={form.currentStock} onChange={setF('currentStock')} error={errors.currentStock} />
            <Input label="Minimum Stock" type="number" min="0" step="0.01" placeholder="0" value={form.minimumStock} onChange={setF('minimumStock')} error={errors.minimumStock} />
          </div>
          <Input label="Cost per Unit (₹) — optional" type="number" min="0" step="0.01" placeholder="0.00" value={form.costPerUnit} onChange={setF('costPerUnit')} />
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 4 }}>
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button loading={saving} onClick={save}>{editing ? 'Save Changes' : 'Add Ingredient'}</Button>
          </div>
        </div>
      </Modal>

      {/* Restock Modal */}
      <Modal open={showRestock} onClose={() => setShowRestock(false)} title={`Restock — ${target?.name}`} width={400}>
        {target && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{
              background:'linear-gradient(135deg,rgba(217,119,6,0.05),rgba(253,246,236,0.8))',
              borderRadius:12, padding:16, display:'flex', justifyContent:'space-between',
              fontSize:13, border:'1px solid rgba(217,119,6,0.12)',
            }}>
              <span style={{ color:'#7C6352' }}>Current: <strong style={{color:'#2C1A0E'}}>{Number(target.currentStock).toFixed(2)} {target.unit}</strong></span>
              <span style={{ color:'#7C6352' }}>Minimum: <strong style={{color:'#2C1A0E'}}>{Number(target.minimumStock).toFixed(2)} {target.unit}</strong></span>
            </div>
            <Input
              label={`Quantity to Add (${target.unit})`}
              type="number" min="0.01" step="0.01" placeholder="Enter amount"
              value={restockQty} onChange={e => setRestockQty(e.target.value)} autoFocus
            />
            {restockQty && Number(restockQty) > 0 && (
              <p style={{ fontSize: 13, color: '#059669', fontWeight: 600 }}>
                New total: {(Number(target.currentStock) + Number(restockQty)).toFixed(2)} {target.unit}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setShowRestock(false)}>Cancel</Button>
              <Button loading={saving} onClick={restock} disabled={!restockQty || Number(restockQty) <= 0}>Add Stock</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
