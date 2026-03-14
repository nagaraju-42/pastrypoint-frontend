import { createContext, useContext, useReducer, useMemo, useCallback } from 'react'

const CartContext = createContext(null)

const TAX_RATE = 0.05 // 5% GST — matches backend TAX_RATE

const init = {
  items: [],           // [{ productId, name, price, quantity, specialInstructions }]
  discountPercent: 0,  // maps to CreateOrderRequest.discountPercent (Double)
  paymentMethod: 'CASH',
  customerName: '',
  customerPhone: '',
  notes: '',
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const exists = state.items.find(i => i.productId === action.product.id)
      if (exists) {
        return {
          ...state,
          items: state.items.map(i =>
            i.productId === action.product.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        }
      }
      return {
        ...state,
        items: [...state.items, {
          productId: action.product.id,
          name: action.product.name,
          price: Number(action.product.price),
          quantity: 1,
          specialInstructions: '',
        }],
      }
    }
    case 'REMOVE':
      return { ...state, items: state.items.filter(i => i.productId !== action.productId) }
    case 'QTY': {
      const qty = action.qty
      if (qty <= 0) return { ...state, items: state.items.filter(i => i.productId !== action.productId) }
      return { ...state, items: state.items.map(i => i.productId === action.productId ? { ...i, quantity: qty } : i) }
    }
    case 'NOTE_ITEM':
      return { ...state, items: state.items.map(i => i.productId === action.productId ? { ...i, specialInstructions: action.value } : i) }
    case 'DISCOUNT':      return { ...state, discountPercent: Number(action.value) || 0 }
    case 'PAYMENT':       return { ...state, paymentMethod: action.value }
    case 'CUST_NAME':     return { ...state, customerName: action.value }
    case 'CUST_PHONE':    return { ...state, customerPhone: action.value }
    case 'NOTES':         return { ...state, notes: action.value }
    case 'CLEAR':         return init
    default:              return state
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, init)

  const totals = useMemo(() => {
    const subtotal    = state.items.reduce((s, i) => s + i.price * i.quantity, 0)
    const discountAmt = subtotal * (state.discountPercent / 100)
    const taxAmt      = (subtotal - discountAmt) * TAX_RATE
    const total       = subtotal - discountAmt + taxAmt
    const count       = state.items.reduce((s, i) => s + i.quantity, 0)
    return { subtotal, discountAmt, taxAmt, total, count }
  }, [state.items, state.discountPercent])

  const addItem    = useCallback(p     => dispatch({ type: 'ADD', product: p }), [])
  const removeItem = useCallback(id    => dispatch({ type: 'REMOVE', productId: id }), [])
  const setQty     = useCallback((id, qty) => dispatch({ type: 'QTY', productId: id, qty }), [])
  const setNote    = useCallback((id, v)   => dispatch({ type: 'NOTE_ITEM', productId: id, value: v }), [])
  const clearCart  = useCallback(()    => dispatch({ type: 'CLEAR' }), [])

  const set = {
    discountPercent: v => dispatch({ type: 'DISCOUNT', value: v }),
    paymentMethod:   v => dispatch({ type: 'PAYMENT',  value: v }),
    customerName:    v => dispatch({ type: 'CUST_NAME', value: v }),
    customerPhone:   v => dispatch({ type: 'CUST_PHONE', value: v }),
    notes:           v => dispatch({ type: 'NOTES',    value: v }),
  }

  return (
    <CartContext.Provider value={{ ...state, ...totals, addItem, removeItem, setQty, setNote, clearCart, set }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside <CartProvider>')
  return ctx
}
