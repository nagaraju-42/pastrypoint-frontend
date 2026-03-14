import { useLocation, useParams, Link } from 'react-router-dom'
import './Confirmation.css'

function formatCurrency(n) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
}

export default function Confirmation() {
  const { id }     = useParams()
  const { state }  = useLocation()

  const customerName = state?.name   ?? 'Customer'
  const items        = state?.items  ?? []
  const total        = state?.total  ?? 0
  const order        = state?.order  ?? {}

  return (
    <div className="conf-page">
      {/* Animated background blobs */}
      <div className="conf-blob conf-blob-1" />
      <div className="conf-blob conf-blob-2" />

      <div className="conf-card scale-in">
        {/* Success checkmark */}
        <div className="conf-check-wrap">
          <div className="conf-check">✓</div>
          <div className="conf-ripple" />
        </div>

        <h1 className="conf-title">Order Placed! 🎉</h1>
        <p className="conf-sub">Thank you, <strong>{customerName}</strong>! We've received your order.</p>

        {/* Order reference */}
        <div className="conf-ref">
          <span className="conf-ref-label">Order Reference</span>
          <span className="conf-ref-id">#{String(id).toUpperCase()}</span>
        </div>

        {/* Items summary */}
        {items.length > 0 && (
          <div className="conf-items">
            <h3>What you ordered</h3>
            <ul>
              {items.map(i => (
                <li key={i.id}>
                  <span className="conf-item-name">{i.name} <span className="conf-item-qty">× {i.qty}</span></span>
                  <span className="conf-item-price">{formatCurrency(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="conf-total">
              <span>Total Paid</span>
              <strong>{formatCurrency(total)}</strong>
            </div>
          </div>
        )}

        {/* ETA banner */}
        <div className="conf-eta">
          <span className="conf-eta-icon">⏱️</span>
          <div>
            <p className="conf-eta-title">Estimated Ready Time</p>
            <p className="conf-eta-time">15 – 25 minutes</p>
          </div>
        </div>

        {/* Status steps */}
        <div className="conf-steps">
          <div className="conf-step conf-step--done">
            <span>✅</span>
            <span>Order Received</span>
          </div>
          <div className="conf-step-line" />
          <div className="conf-step conf-step--active">
            <span>👨‍🍳</span>
            <span>Preparing</span>
          </div>
          <div className="conf-step-line" />
          <div className="conf-step">
            <span>🔔</span>
            <span>Ready for Pickup</span>
          </div>
        </div>

        <Link to="/order" className="conf-again-btn">
          🛍️ Order Again
        </Link>
      </div>
    </div>
  )
}
