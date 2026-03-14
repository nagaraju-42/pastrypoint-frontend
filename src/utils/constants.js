// ── Exact enum values from backend ───────────────────

export const ROLES = ['ADMIN', 'MANAGER', 'CASHIER', 'BAKER']

export const ORDER_STATUS = ['PENDING', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']

export const PAYMENT_METHODS = ['CASH', 'CARD', 'UPI', 'WALLET']

export const PRODUCT_CATEGORIES = [
  'BREAD', 'CAKE', 'PASTRY', 'COOKIE',
  'MUFFIN', 'CROISSANT', 'PIE', 'BEVERAGE', 'OTHER',
]

export const INGREDIENT_UNITS = [
  'KG', 'GRAMS', 'LITERS', 'ML', 'PIECES', 'DOZENS', 'BAGS', 'BOXES',
]

export const CATEGORY_EMOJI = {
  BREAD: '🍞', CAKE: '🎂', PASTRY: '🥐', COOKIE: '🍪',
  MUFFIN: '🧁', CROISSANT: '🥐', PIE: '🥧', BEVERAGE: '☕', OTHER: '🛒',
}

export const STATUS_META = {
  PENDING:   { label: 'Pending',   color: '#92400e', bg: '#fef3c7', dot: '#f59e0b' },
  PREPARING: { label: 'Preparing', color: '#1e40af', bg: '#dbeafe', dot: '#3b82f6' },
  READY:     { label: 'Ready',     color: '#065f46', bg: '#d1fae5', dot: '#10b981' },
  COMPLETED: { label: 'Completed', color: '#374151', bg: '#f3f4f6', dot: '#6b7280' },
  CANCELLED: { label: 'Cancelled', color: '#991b1b', bg: '#fee2e2', dot: '#ef4444' },
}

// ── Formatters ─────────────────────────────────────
export function inr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2,
  }).format(amount ?? 0)
}

export function inrCompact(amount) {
  const n = Number(amount ?? 0)
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
  if (n >= 1000)   return `₹${(n / 1000).toFixed(1)}K`
  return `₹${n.toFixed(0)}`
}

export function fmtDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

export function fmtTime(d) {
  if (!d) return ''
  return new Date(d).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
}

export function minutesSince(d) {
  return Math.floor((Date.now() - new Date(d).getTime()) / 60000)
}
