/**
 * Menu component
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Renders the full restaurant menu page:
 *   – Restaurant hero with name, cuisine, rating, delivery time
 *   – Sticky category filter pills
 *   – Food items grouped by category
 *   – Sticky cart summary sidebar (desktop) with live subtotal
 *   – Conflict toast when user tries to mix restaurants
 *
 * Receives:
 *   restaurant {object} — full restaurant object from restaurants.js
 */
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Star, Clock, Users, AlertCircle, X, ShoppingCart, Search } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import FoodItem from './FoodItem'
import './ordering.css'

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

function groupByCategory(menu) {
  return menu.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = []
    acc[item.category].push(item)
    return acc
  }, {})
}

// ─── Conflict toast ───────────────────────────────────────────────────────────
function ConflictToast({ restaurantName, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="menu-conflict-toast" role="alert">
      <AlertCircle size={18} style={{ flexShrink: 0 }} />
      <span>
        Your cart already has items from another restaurant. Clear your cart to add
        from <strong>{restaurantName}</strong>.
      </span>
      <button className="menu-conflict-toast__close" onClick={onClose} aria-label="Dismiss">
        <X size={14} />
      </button>
    </div>
  )
}

// ─── Sticky cart summary sidebar ──────────────────────────────────────────────
function CartSummaryPanel({ cartItems, cartRestaurantId, restaurantId, getCartTotals, getTotalItems }) {
  const isThisRestaurant = cartRestaurantId === restaurantId
  const relevantItems = isThisRestaurant ? cartItems : []
  const totalItems = relevantItems.reduce((s, i) => s + i.quantity, 0)
  const totals = isThisRestaurant ? getCartTotals() : { subtotal: 0, totalDiscount: 0, finalTotal: 0 }

  return (
    <aside className="cart-summary-panel" aria-label="Cart summary">
      <div className="cart-summary-panel__header">
        <span className="cart-summary-panel__title">
          <ShoppingCart size={16} style={{ display: 'inline', marginRight: 6 }} />
          Your Order
        </span>
        {totalItems > 0 && (
          <span className="cart-summary-panel__count">{totalItems} items</span>
        )}
      </div>

      {relevantItems.length === 0 ? (
        <p className="cart-summary-panel__empty">
          No items added yet. <br /> Start by adding dishes from the menu.
        </p>
      ) : (
        <>
          <div className="cart-summary-panel__items">
            {relevantItems.map((item) => (
              <div className="cart-summary-row" key={item.id}>
                <img src={item.image} alt={item.name} className="cart-summary-row__img" />
                <div className="cart-summary-row__info">
                  <div className="cart-summary-row__name">{item.name}</div>
                  <div className="cart-summary-row__unit-price">
                    {item.quantity} × {formatINR(item.price)}
                  </div>
                </div>
                <div className="cart-summary-row__total">
                  {formatINR(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary-panel__footer">
            <div className="cart-summary-panel__subtotal">
              <span className="cart-summary-panel__subtotal-label">Subtotal</span>
              <span className="cart-summary-panel__subtotal-value">{formatINR(totals.subtotal)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="cart-summary-panel__subtotal" style={{ color: '#267E3E' }}>
                <span>Discount</span>
                <span>−{formatINR(totals.totalDiscount)}</span>
              </div>
            )}
            <Link to="/cart" className="cart-summary-panel__cta">
              Review Cart →
            </Link>
          </div>
        </>
      )}
    </aside>
  )
}

// ─── Main Menu component ──────────────────────────────────────────────────────
export default function Menu({ restaurant }) {
  const { cartItems, cartRestaurantId, getCartTotals, getTotalItems, clearCart } = useCart()
  const [activeCategory, setActiveCategory] = useState(null)
  const [showConflict, setShowConflict] = useState(false)
  const [conflictSource, setConflictSource] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const categoryRefs = useRef({})

  const grouped = groupByCategory(restaurant.menu)
  const categories = Object.keys(grouped)

  // ── Filtered categories based on search ─────────────────────────────────
  const filteredCategories = searchQuery.trim()
    ? categories
        .map(cat => ({
          name: cat,
          items: grouped[cat].filter(item => {
            const q = searchQuery.toLowerCase()
            return (
              item.name.toLowerCase().includes(q) ||
              (item.description || '').toLowerCase().includes(q)
            )
          }),
        }))
        .filter(cat => cat.items.length > 0)
    : categories.map(cat => ({ name: cat, items: grouped[cat] }))

  // Set first category as default active
  useEffect(() => {
    if (categories.length > 0 && !activeCategory) {
      setActiveCategory(categories[0])
    }
  }, [categories, activeCategory])

  const handleConflict = useCallback(() => {
    setShowConflict(true)
  }, [])

  const dismissConflict = useCallback(() => {
    setShowConflict(false)
  }, [])

  function scrollToCategory(cat) {
    setActiveCategory(cat)
    const el = categoryRefs.current[cat]
    if (el) {
      // Offset for sticky navbar + category bar
      const offset = 64 + 56
      const top = el.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  // Find conflicting restaurant name for the toast message
  const conflictingRestaurant = cartRestaurantId && cartRestaurantId !== restaurant.id
    ? cartRestaurantId
    : null

  return (
    <div className="menu-page">
      {/* Hero */}
      <section className="menu-hero">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="menu-hero__img"
        />
        <div className="menu-hero__overlay">
          <div className="menu-hero__info">
            <h1 className="menu-hero__name">{restaurant.name}</h1>
            <div className="menu-hero__meta">
              <span className="menu-hero__meta-item">
                <Star size={14} fill="currentColor" />
                {restaurant.rating}
              </span>
              <span className="menu-hero__meta-item">
                <Clock size={14} />
                {restaurant.deliveryTime}
              </span>
              <span className="menu-hero__meta-item">
                <Users size={14} />
                {restaurant.minPeople}–{restaurant.maxPeople} people
              </span>
              <span className="menu-hero__meta-item">{restaurant.cuisine}</span>
              {restaurant.bulkDiscount && (
                <span className="menu-hero__badge">Bulk Discount Available</span>
              )}
            </div>
          </div>
        </div>
      </section>
      {/* Bulk discount info bar */}
      <div className="menu-guest-bar">
        <span className="menu-guest-bar__text">
          🏷️ <strong>Bulk discounts available</strong> — select people count per item to apply
        </span>
      </div>

      {/* Category pills */}
      <nav className="menu-categories" aria-label="Menu categories">        <div className="menu-categories__inner">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`menu-category-pill${activeCategory === cat ? ' menu-category-pill--active' : ''}`}
              onClick={() => scrollToCategory(cat)}
              aria-current={activeCategory === cat ? 'true' : undefined}
            >
              {cat}
            </button>
          ))}
        </div>
      </nav>

      {/* Search bar */}
      <div className="menu-search-wrap">
        <div className="menu-search-input-row">
          <Search size={15} color="#93959F" style={{ flexShrink: 0 }} />
          <input
            className="menu-search-input"
            type="text"
            placeholder="Search dishes, food items…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            aria-label="Search menu items"
          />
          {searchQuery && (
            <button className="menu-search-clear" onClick={() => setSearchQuery('')} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Menu body */}
      <div className="menu-body">
        {/* Food sections */}
        <div>
          {searchQuery.trim() && filteredCategories.length === 0 ? (
            <div className="menu-search-empty">
              <div className="menu-search-empty__icon">🔍</div>
              <p className="menu-search-empty__text">No dishes match "{searchQuery}"</p>
              <button className="menu-search-empty__btn" onClick={() => setSearchQuery('')}>
                Clear Search
              </button>
            </div>
          ) : (
            filteredCategories.map(({ name: cat, items }) => (
              <section
                key={cat}
                className="menu-section"
                ref={(el) => { categoryRefs.current[cat] = el }}
              >
                <h2 className="menu-section__title">
                  {cat}
                  <span className="menu-section__count">{items.length}</span>
                </h2>

                {items.map((item, idx) => (
                  <FoodItem
                    key={item.id}
                    item={item}
                    restaurantId={restaurant.id}
                    isLast={idx === items.length - 1}
                    onConflict={handleConflict}
                  />
                ))}
              </section>
            ))
          )}
        </div>

        {/* Sticky cart sidebar */}
        <CartSummaryPanel
          cartItems={cartItems}
          cartRestaurantId={cartRestaurantId}
          restaurantId={restaurant.id}
          getCartTotals={getCartTotals}
          getTotalItems={getTotalItems}
        />
      </div>

      {/* Restaurant-conflict toast */}
      {showConflict && (
        <ConflictToast
          restaurantName={restaurant.name}
          onClose={dismissConflict}
        />
      )}

      {/* Floating view-cart bar */}
      {getTotalItems() > 0 && cartRestaurantId === restaurant.id && (
        <Link to="/cart" className="menu-float-cart">
          <span className="menu-float-cart__count">{getTotalItems()} items</span>
          <span className="menu-float-cart__label">View Cart</span>
          <span className="menu-float-cart__price">{formatINR(getCartTotals().finalTotal)}</span>
        </Link>
      )}
    </div>
  )
}
