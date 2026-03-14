import { useState, useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { getProducts } from '../../api/productService'
import { createOrder } from '../../api/orderService'
import './CustomerOrder.css'

/** Unwrap backend envelope: { success, data: [...] } OR direct array */
function unwrapProducts(res) {
  const d = res.data
  const arr = d?.data ?? d?.content ?? d
  return Array.isArray(arr) ? arr : []
}

const CATEGORIES = ['All', 'BREAD', 'PASTRY', 'CAKE', 'COOKIE', 'BEVERAGE', 'SAVORY', 'SPECIAL']

const PAYMENT_METHODS = [
  { value: 'CASH',  label: '💵 Cash',      desc: 'Pay at counter' },
  { value: 'CARD',  label: '💳 Card',      desc: 'Debit / Credit' },
  { value: 'UPI',   label: '📱 UPI',       desc: 'GPay, PhonePe…' },
]

function formatCurrency(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
}

export default function CustomerOrder() {
  const navigate = useNavigate()

  /* — Products — */
  const [products, setProducts]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)
  const [category, setCategory]     = useState('All')
  const [search, setSearch]         = useState('')

  /* — Cart — */
  const [cart, setCart] = useState({}) // { productId: quantity }

  /* — Checkout — */
  const [step, setStep]             = useState('menu')   // 'menu' | 'checkout'
  const [form, setForm]             = useState({ name: '', phone: '', payment: 'CASH', notes: '' })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError]   = useState('')

  /* — Mobile cart drawer — */
  const [cartOpen, setCartOpen]     = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getProducts()
      .then(res => setProducts(unwrapProducts(res).filter(p => p.available !== false)))
      .catch(() => setError('Could not load menu. Please try again.'))
      .finally(() => setLoading(false))
  }, [])

  /* — Derived — */
  const filtered = products.filter(p => {
    const matchCat  = category === 'All' || p.category === category
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const cartItems = Object.entries(cart)
    .map(([id, qty]) => ({ ...products.find(p => String(p.id) === id), qty }))
    .filter(i => i.id && i.qty > 0)

  const cartCount   = cartItems.reduce((s, i) => s + i.qty, 0)
  const cartSubtotal = cartItems.reduce((s, i) => s + i.price * i.qty, 0)

  /* — Cart actions — */
  const setQty = useCallback((id, delta) => {
    setCart(prev => {
      const key = String(id)
      const next = (prev[key] ?? 0) + delta
      if (next <= 0) { const c = { ...prev }; delete c[key]; return c }
      return { ...prev, [key]: next }
    })
  }, [])

  const clearCart = () => setCart({})

  /* — Checkout submit — */
  const handlePlaceOrder = async () => {
    if (!form.name.trim())  return setFormError('Please enter your name.')
    if (!form.phone.trim()) return setFormError('Please enter your phone number.')
    if (cartItems.length === 0) return setFormError('Your cart is empty.')
    setFormError('')
    setSubmitting(true)
    try {
      const payload = {
        customerName:  form.name.trim(),
        customerPhone: form.phone.trim(),
        paymentMethod: form.payment,
        notes:         form.notes.trim() || undefined,
        items:         cartItems.map(i => ({ productId: i.id, quantity: i.qty })),
      }
      const res = await createOrder(payload)
      const orderId = res.data?.id ?? res.data?.orderId ?? 'NEW'
      navigate(`/order/confirmation/${orderId}`, {
        state: { order: res.data, items: cartItems, total: cartSubtotal, name: form.name }
      })
    } catch (err) {
      const msg = err.response?.data?.message ?? err.response?.data ?? 'Failed to place order. Please try again.'
      setFormError(String(msg))
    } finally {
      setSubmitting(false)
    }
  }

  /* ──────────────────── RENDER ──────────────────── */
  const customer = (() => { try { return JSON.parse(localStorage.getItem('pp_customer') || 'null') } catch { return null } })()

  return (
    <div className="co-page">
      {/* ── Hero ── */}
      <header className="co-hero">
        <div className="co-hero-inner">
          <Link to="/" className="co-hero-brand">
            <span className="co-hero-icon">🥐</span>
            <div>
              <h1 className="co-hero-title">Pastry Point</h1>
              <p className="co-hero-sub">Order fresh — baked with love 🍞</p>
            </div>
          </Link>

          <div className="co-hero-nav">
            {customer ? (
              <div className="co-hero-user">
                <span className="co-hero-user-name">👋 {customer.name}</span>
                <button className="co-hero-nav-link" onClick={() => { localStorage.removeItem('pp_customer'); window.location.href = '/order' }}>Logout</button>
              </div>
            ) : (
              <>
                <Link to="/customer/login"    className="co-hero-nav-link">Login</Link>
                <Link to="/customer/register" className="co-hero-nav-btn">Register</Link>
              </>
            )}
            {/* Mobile cart button */}
            <button className="co-cart-fab" onClick={() => setCartOpen(true)} aria-label="View cart">
              🛒
              {cartCount > 0 && <span className="co-cart-fab-badge">{cartCount}</span>}
            </button>
          </div>
        </div>
      </header>


      <div className="co-body">
        {/* ── LEFT: Menu ── */}
        <main className={`co-menu ${step === 'checkout' ? 'co-menu--hidden' : ''}`}>
          {/* Search + filter */}
          <div className="co-controls">
            <div className="co-search-wrap">
              <span className="co-search-icon">🔍</span>
              <input
                className="co-search"
                placeholder="Search pastries, cakes, bread…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="co-cats">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  className={`filter-chip ${category === c ? 'active' : ''}`}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Product grid */}
          {loading && (
            <div className="co-spinner-wrap">
              <div className="co-spinner" />
              <p>Loading menu…</p>
            </div>
          )}
          {error && <div className="alert-banner danger">{error}</div>}
          {!loading && !error && filtered.length === 0 && (
            <div className="co-empty">
              <span>🛍️</span>
              <p>No items found</p>
            </div>
          )}
          {!loading && !error && (
            <div className="co-product-grid stagger">
              {filtered.map(p => (
                <ProductCard key={p.id} product={p} qty={cart[String(p.id)] ?? 0} onQtyChange={setQty} />
              ))}
            </div>
          )}
        </main>

        {/* ── RIGHT: Cart / Checkout ── */}
        <aside className={`co-cart-panel ${cartOpen ? 'co-cart-panel--open' : ''}`}>
          <button className="co-cart-close" onClick={() => setCartOpen(false)}>✕</button>

          {step === 'menu' ? (
            <CartPanel
              items={cartItems}
              subtotal={cartSubtotal}
              count={cartCount}
              onQtyChange={setQty}
              onClear={clearCart}
              onCheckout={() => { setStep('checkout'); setCartOpen(false) }}
            />
          ) : (
            <CheckoutPanel
              form={form}
              onFormChange={(k, v) => setForm(f => ({ ...f, [k]: v }))}
              items={cartItems}
              subtotal={cartSubtotal}
              error={formError}
              submitting={submitting}
              onBack={() => setStep('menu')}
              onSubmit={handlePlaceOrder}
            />
          )}
        </aside>

        {/* Mobile overlay */}
        {cartOpen && <div className="co-overlay" onClick={() => setCartOpen(false)} />}
      </div>
    </div>
  )
}

/* ── Product Card ───────────────────────────────── */
function ProductCard({ product, qty, onQtyChange }) {
  const { id, name, description, price, category } = product
  return (
    <div className={`co-product-card fade-up ${qty > 0 ? 'co-product-card--selected' : ''}`}>
      <div className="co-product-cat-badge">{category}</div>
      <div className="co-product-emoji">{getCategoryEmoji(category)}</div>
      <div className="co-product-info">
        <h3 className="co-product-name">{name}</h3>
        {description && <p className="co-product-desc">{description}</p>}
        <div className="co-product-footer">
          <span className="co-product-price">{formatCurrency(price)}</span>
          {qty === 0 ? (
            <button className="co-add-btn" onClick={() => onQtyChange(id, 1)}>
              + Add
            </button>
          ) : (
            <div className="co-qty-ctrl">
              <button onClick={() => onQtyChange(id, -1)}>−</button>
              <span>{qty}</span>
              <button onClick={() => onQtyChange(id, 1)}>+</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Cart Panel ─────────────────────────────────── */
function CartPanel({ items, subtotal, count, onQtyChange, onClear, onCheckout }) {
  return (
    <div className="co-cart">
      <div className="co-cart-header">
        <h2>🛒 Your Cart</h2>
        {items.length > 0 && (
          <button className="co-cart-clear" onClick={onClear}>Clear</button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="co-cart-empty">
          <span>🧺</span>
          <p>Your cart is empty</p>
          <small>Add items from the menu!</small>
        </div>
      ) : (
        <>
          <ul className="co-cart-list">
            {items.map(item => (
              <li key={item.id} className="co-cart-item">
                <div className="co-cart-item-info">
                  <span className="co-cart-item-name">{item.name}</span>
                  <span className="co-cart-item-price">{formatCurrency(item.price * item.qty)}</span>
                </div>
                <div className="co-qty-ctrl co-qty-ctrl--sm">
                  <button onClick={() => onQtyChange(item.id, -1)}>−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => onQtyChange(item.id, 1)}>+</button>
                </div>
              </li>
            ))}
          </ul>

          <div className="co-cart-summary">
            <div className="co-cart-row">
              <span>Items ({count})</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="co-cart-row co-cart-row--total">
              <span>Total</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <button className="co-checkout-btn" onClick={onCheckout}>
              Proceed to Checkout →
            </button>
          </div>
        </>
      )}
    </div>
  )
}

/* ── Checkout Panel ─────────────────────────────── */
function CheckoutPanel({ form, onFormChange, items, subtotal, error, submitting, onBack, onSubmit }) {
  return (
    <div className="co-checkout">
      <div className="co-cart-header">
        <button className="co-back-btn" onClick={onBack}>← Back</button>
        <h2>Checkout</h2>
      </div>

      <div className="co-checkout-form">
        <div className="co-field">
          <label>Your Name *</label>
          <input
            value={form.name}
            onChange={e => onFormChange('name', e.target.value)}
            placeholder="e.g. Riya Sharma"
          />
        </div>

        <div className="co-field">
          <label>Phone Number *</label>
          <input
            type="tel"
            value={form.phone}
            onChange={e => onFormChange('phone', e.target.value)}
            placeholder="e.g. 9876543210"
          />
        </div>

        <div className="co-field">
          <label>Payment Method *</label>
          <div className="co-payment-grid">
            {PAYMENT_METHODS.map(pm => (
              <button
                key={pm.value}
                className={`co-payment-opt ${form.payment === pm.value ? 'active' : ''}`}
                onClick={() => onFormChange('payment', pm.value)}
                type="button"
              >
                <span className="co-payment-label">{pm.label}</span>
                <span className="co-payment-desc">{pm.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="co-field">
          <label>Special Instructions</label>
          <textarea
            value={form.notes}
            onChange={e => onFormChange('notes', e.target.value)}
            placeholder="Allergies, customisations, pickup time…"
            rows={3}
          />
        </div>
      </div>

      {/* Order summary */}
      <div className="co-order-summary">
        <h3>Order Summary</h3>
        <ul>
          {items.map(i => (
            <li key={i.id}>
              <span>{i.name} × {i.qty}</span>
              <span>{formatCurrency(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="co-cart-row co-cart-row--total">
          <span>Total</span>
          <strong>{formatCurrency(subtotal)}</strong>
        </div>
      </div>

      {error && <div className="alert-banner danger" style={{ marginTop: 12 }}>{error}</div>}

      <button
        className="co-checkout-btn"
        onClick={onSubmit}
        disabled={submitting}
      >
        {submitting ? '⏳ Placing Order…' : '🎉 Place Order'}
      </button>
    </div>
  )
}

/* ── Helpers ─────────────────────────────────────── */
function getCategoryEmoji(cat) {
  const map = {
    BREAD: '🍞', PASTRY: '🥐', CAKE: '🎂', COOKIE: '🍪',
    BEVERAGE: '☕', SAVORY: '🥪', SPECIAL: '✨',
  }
  return map[cat] ?? '🥐'
}
