/**
 * Cart component
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Full cart review page. Displays:
 *   – Restaurant identity bar with Clear Cart action
 *   – Each item: image, veg badge, name, unit price, quantity controls, item total, remove button
 *   – Order summary sidebar: item count, subtotal, discount note, Proceed to Checkout CTA
 *   – Empty cart state with link back to restaurant listing
 *
 * INTEGRATION NOTE FOR LIKITHA:
 *   The Order Summary section renders a placeholder note where your discount
 *   component should be inserted. Look for the comment "LIKITHA: insert discount
 *   component here". Your component receives:
 *     subtotal      {number}  raw food subtotal in INR
 *     numberOfPeople {number} (from your own input / state)
 *
 * INTEGRATION NOTE FOR YASASVI:
 *   The "Proceed to Checkout" button links to /checkout. When you build that
 *   page, read cartItems, cartRestaurantId and getCartSubtotal() from CartContext.
 */
import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, ShoppingBag, Info, Users } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { useGuestCount } from '../../context/GuestCountContext'
import { getRestaurantById } from '../../data/restaurants'
import QuantitySelector from './QuantitySelector'
import './ordering.css'

// ─── Helper ───────────────────────────────────────────────────────────────────
function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

// ─── Veg badge ────────────────────────────────────────────────────────────────
function VegBadge({ isVeg }) {
  return (
    <div
      className={`cart-item__veg-badge ${isVeg ? 'cart-item__veg-badge--veg' : 'cart-item__veg-badge--nonveg'}`}
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    >
      <span className="cart-item__veg-badge-dot" />
    </div>
  )
}

// ─── Single cart item row ─────────────────────────────────────────────────────
function CartItemRow({ item }) {
  const { updateQuantity, removeFromCart } = useCart()

  return (
    <article className="cart-item">
      <img
        src={item.image}
        alt={item.name}
        className="cart-item__img"
        loading="lazy"
      />

      <div className="cart-item__info">
        <div className="cart-item__header">
          <VegBadge isVeg={item.isVeg} />
          <h3 className="cart-item__name">{item.name}</h3>
        </div>
        <p className="cart-item__unit-price">{formatINR(item.price)} per serving</p>
      </div>

      <div className="cart-item__controls">
        <QuantitySelector
          quantity={item.quantity}
          small
          onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
          onDecrease={() => updateQuantity(item.id, item.quantity - 1)}
        />

        <div className="cart-item__total">{formatINR(item.price * item.quantity)}</div>

        <button
          className="cart-item__remove"
          onClick={() => removeFromCart(item.id)}
          aria-label={`Remove ${item.name} from cart`}
          title="Remove item"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  )
}

// ─── Order summary sidebar ────────────────────────────────────────────────────
function OrderSummary({ cartItems, getCartSubtotal, getTotalItems }) {
  const { guestCount } = useGuestCount()
  const subtotal    = getCartSubtotal()
  const totalItems  = getTotalItems()
  const totalDishes = cartItems.length

  return (
    <aside className="cart-order-summary" aria-label="Order summary">
      <div className="cart-order-summary__header">
        <h2 className="cart-order-summary__title">Order Summary</h2>
      </div>

      <div className="cart-order-summary__body">
        <div className="cart-order-summary__row">
          <span>Dishes ({totalDishes} items)</span>
          <span>{totalItems} pieces</span>
        </div>
        <div className="cart-order-summary__row">
          <span>
            <Users size={13} style={{ display:'inline', marginRight:4, verticalAlign:'middle' }} />
            Ordering for
          </span>
          <span style={{ fontWeight: 700, color: '#FC8019' }}>{guestCount} people</span>
        </div>
        <div className="cart-order-summary__row">
          <span>Food subtotal</span>
          <span>{formatINR(subtotal)}</span>
        </div>

        {/* ── LIKITHA: insert your discount component here ───────────────
            Your component sits between the subtotal row and the total row.
            It should receive `subtotal` as a prop and render:
              – People count selector
              – Applicable discount %
              – Discount amount
              – Final payable amount
            Until it's integrated, we show a placeholder note.
        ─────────────────────────────────────────────────────────────────── */}
        <div className="cart-order-summary__discount-note">
          <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
          Bulk discounts (5–20%) will be applied based on the number of people
          at checkout. Likitha's pricing module calculates the final amount.
        </div>

        <div className="cart-order-summary__row cart-order-summary__row--total">
          <span>Subtotal (before discount)</span>
          <span>{formatINR(subtotal)}</span>
        </div>
      </div>

      <div className="cart-order-summary__footer">
        <Link to="/checkout" className="cart-order-summary__checkout-btn">
          Proceed to Checkout →
        </Link>
        <Link to="/bulk-orders" className="cart-order-summary__continue-btn">
          + Add More Items
        </Link>
      </div>
    </aside>
  )
}

// ─── Main Cart component ──────────────────────────────────────────────────────
export default function Cart() {
  const { cartItems, cartRestaurantId, clearCart, getCartSubtotal, getTotalItems } = useCart()
  const [confirmClear, setConfirmClear] = useState(false)

  const restaurant = cartRestaurantId ? getRestaurantById(cartRestaurantId) : null
  const totalItems = getTotalItems()

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <div className="cart-page__inner">
          <div className="cart-empty">
            <div className="cart-empty__icon">
              <ShoppingBag size={64} color="#E9E9EB" />
            </div>
            <h2 className="cart-empty__heading">Your cart is empty</h2>
            <p className="cart-empty__sub">
              Browse restaurants and add items to get started.
            </p>
            <Link to="/bulk-orders" className="cart-empty__btn">
              Browse Restaurants
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <div className="cart-page__inner">
        {/* Page header */}
        <header className="cart-page__header">
          <h1 className="cart-page__heading">Your Cart</h1>
          <p className="cart-page__subheading">
            {totalItems} item{totalItems !== 1 ? 's' : ''} from{' '}
            {restaurant ? restaurant.name : 'a restaurant'}
          </p>
        </header>

        <div className="cart-page__grid">
          {/* Left: items */}
          <div>
            {/* Restaurant bar */}
            {restaurant && (
              <div className="cart-restaurant-bar">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="cart-restaurant-bar__img"
                />
                <div className="cart-restaurant-bar__info">
                  <div className="cart-restaurant-bar__name">{restaurant.name}</div>
                  <div className="cart-restaurant-bar__sub">{restaurant.cuisine}</div>
                </div>

                {!confirmClear ? (
                  <button
                    className="cart-restaurant-bar__clear"
                    onClick={() => setConfirmClear(true)}
                  >
                    Clear Cart
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      style={{
                        fontSize: '0.8rem', fontWeight: 600, color: '#fff',
                        background: '#c53030', padding: '6px 12px',
                        borderRadius: 6, border: 'none', cursor: 'pointer',
                      }}
                      onClick={() => { clearCart(); setConfirmClear(false) }}
                    >
                      Yes, clear
                    </button>
                    <button
                      style={{
                        fontSize: '0.8rem', fontWeight: 600, color: '#282C3F',
                        background: '#E9E9EB', padding: '6px 12px',
                        borderRadius: 6, border: 'none', cursor: 'pointer',
                      }}
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Item rows */}
            {cartItems.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </div>

          {/* Right: order summary */}
          <OrderSummary
            cartItems={cartItems}
            getCartSubtotal={getCartSubtotal}
            getTotalItems={getTotalItems}
          />
        </div>
      </div>
    </div>
  )
}
