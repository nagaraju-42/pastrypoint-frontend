import { Link } from 'react-router-dom'
import './CustomerHome.css'

const FEATURES = [
  { icon: '🥐', title: 'Fresh Daily',        desc: 'Baked every morning from scratch using authentic recipes.' },
  { icon: '⚡', title: 'Quick Ordering',     desc: 'Browse, add to cart, and checkout in under 2 minutes.' },
  { icon: '🚀', title: 'Fast Preparation',   desc: 'Your order is ready in 15–25 minutes. We move fast!' },
  { icon: '💳', title: 'Easy Payment',        desc: 'Pay by Cash, Card, or UPI — whichever suits you best.' },
]

const POPULAR = [
  { emoji: '🥐', name: 'Butter Croissant',     tag: 'Best Seller' },
  { emoji: '🎂', name: 'Birthday Cake',         tag: 'Made to Order' },
  { emoji: '☕', name: 'Café Latte',             tag: 'Morning Pick-me-up' },
  { emoji: '🍪', name: 'Chocolate Chip Cookie', tag: 'Classic Favourite' },
  { emoji: '🧁', name: 'Vanilla Cupcake',       tag: 'Customer Loved' },
  { emoji: '🍞', name: 'Sourdough Loaf',        tag: 'Artisan Baked' },
]

export default function CustomerHome() {
  return (
    <div className="ch-page">
      {/* ── Navbar ── */}
      <nav className="ch-nav">
        <div className="ch-nav-inner">
          <div className="ch-nav-brand">
            <span>🥐</span>
            <span>Pastry Point</span>
          </div>
          <div className="ch-nav-links">
            <a href="#popular">Our Menu</a>
            <a href="#features">How it Works</a>
          </div>
          <div className="ch-nav-auth">
            <Link to="/customer/login"    className="ch-nav-login">Login</Link>
            <Link to="/customer/register" className="ch-nav-register">Register</Link>
            <Link to="/order"             className="ch-nav-order">Order Now 🛒</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="ch-hero">
        <div className="ch-hero-blob ch-hero-blob-1" />
        <div className="ch-hero-blob ch-hero-blob-2" />

        <div className="ch-hero-content">
          <div className="ch-hero-badge">🌟 Freshly Baked Every Day</div>
          <h1 className="ch-hero-title">
            Artisan Pastries,<br />
            <span className="ch-hero-gradient">Delivered Fresh</span>
          </h1>
          <p className="ch-hero-desc">
            From golden croissants to celebration cakes — order your favourite baked goods
            online and have them ready for pickup in minutes.
          </p>
          <div className="ch-hero-ctas">
            <Link to="/order" className="ch-cta-primary">
              🛒 Order Now
            </Link>
            <Link to="/customer/register" className="ch-cta-secondary">
              Create Account →
            </Link>
          </div>

          <div className="ch-hero-stats">
            <div className="ch-stat"><strong>500+</strong><span>Happy Customers</span></div>
            <div className="ch-stat-sep" />
            <div className="ch-stat"><strong>50+</strong><span>Menu Items</span></div>
            <div className="ch-stat-sep" />
            <div className="ch-stat"><strong>15 min</strong><span>Avg. Prep Time</span></div>
          </div>
        </div>

        <div className="ch-hero-visual">
          <div className="ch-hero-circle">
            <div className="ch-floating-items">
              {['🥐','🎂','🍪','🧁','🍞','☕','🥧','🍰'].map((e,i) => (
                <span key={i} className={`ch-float ch-float-${i+1}`}>{e}</span>
              ))}
            </div>
            <div className="ch-hero-main-emoji">🥐</div>
          </div>
        </div>
      </section>

      {/* ── Popular Items ── */}
      <section className="ch-popular" id="popular">
        <div className="ch-section-inner">
          <div className="ch-section-header">
            <div className="ch-section-badge">🔥 Popular Picks</div>
            <h2 className="ch-section-title">Customer Favourites</h2>
            <p className="ch-section-sub">Our most-loved items — order them before they sell out!</p>
          </div>

          <div className="ch-popular-grid stagger">
            {POPULAR.map((item, i) => (
              <div key={i} className="ch-popular-card fade-up">
                <div className="ch-popular-emoji">{item.emoji}</div>
                <div className="ch-popular-tag">{item.tag}</div>
                <h3 className="ch-popular-name">{item.name}</h3>
              </div>
            ))}
          </div>

          <div className="ch-popular-cta">
            <Link to="/order" className="ch-cta-primary">
              See Full Menu →
            </Link>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="ch-features" id="features">
        <div className="ch-section-inner">
          <div className="ch-section-header">
            <div className="ch-section-badge">✨ Simple & Easy</div>
            <h2 className="ch-section-title">How It Works</h2>
          </div>

          <div className="ch-features-grid stagger">
            {FEATURES.map((f, i) => (
              <div key={i} className="ch-feature-card fade-up">
                <div className="ch-feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="ch-cta-section">
        <div className="ch-cta-inner">
          <h2>Ready to order?</h2>
          <p>Browse our full menu and get your favourites delivered fresh.</p>
          <div className="ch-hero-ctas">
            <Link to="/order"             className="ch-cta-primary">🛒 Start Ordering</Link>
            <Link to="/customer/register" className="ch-cta-light">Create Free Account</Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="ch-footer">
        <div className="ch-footer-inner">
          <div className="ch-footer-brand">
            <span>🥐</span> Pastry Point
          </div>
          <p className="ch-footer-copy">© 2025 Pastry Point. Baked with love.</p>
          <Link to="/login" className="ch-footer-staff">Staff Portal →</Link>
        </div>
      </footer>
    </div>
  )
}
