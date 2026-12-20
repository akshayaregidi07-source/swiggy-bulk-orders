/**
 * Navbar – inner pages (menu, cart, checkout)
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Not shown on the Home page (/) which has its own header.
 * Uses the same dark Swiggy charcoal style.
 *
 * TEAM NOTES:
 *   – Cart badge reads from CartContext (item count + discount total).
 *   – Guest count is now per-item (Phase 2) — global guest pill removed.
 */
import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingCart, ChevronLeft } from 'lucide-react'
import { useCart } from '../context/CartContext'
import './Navbar.css'

export default function Navbar() {
  const { getTotalItems, getCartTotals } = useCart()
  const totalItems = getTotalItems()
  const location = useLocation()
  const navigate = useNavigate()

  // Not rendered on the home page — Home has its own header
  if (location.pathname === '/') return null

  const isCart = location.pathname === '/cart'
  const totals = totalItems > 0 ? getCartTotals() : null

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        {/* Back button */}
        <button
          className="navbar__back"
          onClick={() => navigate(-1)}
          aria-label="Go back"
        >
          <ChevronLeft size={22} color="#fff" />
        </button>

        {/* Title */}
        <div className="navbar__title-area">
          {isCart ? (
            <span className="navbar__title">Your Cart</span>
          ) : (
            <Link to="/" className="navbar__brand">
              swiggy <span className="navbar__brand-accent">bulk</span>
            </Link>
          )}
        </div>

        {/* Right: cart icon with badge */}
        <div className="navbar__right">
          {totals && totals.totalDiscount > 0 && (
            <span className="navbar__guest-pill" style={{ background: 'rgba(38,126,62,0.25)', color: '#7ee89b', borderColor: '#267E3E' }}>
              🏷️ Saving on order
            </span>
          )}
          <Link to="/cart" className="navbar__cart-btn" aria-label="View cart">
            <ShoppingCart size={20} color="#fff" />
            {totalItems > 0 && (
              <span className="navbar__cart-badge">{totalItems}</span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  )
}
