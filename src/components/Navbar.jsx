/**
 * Navbar – inner pages (menu, cart, checkout)
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Not shown on the Home page (/) which has its own header.
 * Uses the same dark Swiggy charcoal style.
 *
 * TEAM NOTES:
 *   – Cart badge reads from CartContext.
 *   – Guest pill reads from GuestCountContext.
 *   – Do not remove either import.
 */
import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingCart, ChevronLeft } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useGuestCount } from '../context/GuestCountContext'
import './Navbar.css'

export default function Navbar() {
  const { getTotalItems } = useCart()
  const { guestCount } = useGuestCount()
  const totalItems = getTotalItems()
  const location = useLocation()
  const navigate = useNavigate()

  // Not rendered on the home page — Home has its own header
  if (location.pathname === '/') return null

  const isCart = location.pathname === '/cart'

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

        {/* Right: guest pill + cart */}
        <div className="navbar__right">
          {guestCount > 0 && (
            <span className="navbar__guest-pill">👥 {guestCount}</span>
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
