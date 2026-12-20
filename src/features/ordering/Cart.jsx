/**
 * Cart component – Phase 4
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Displays:
 *   – Per-item people-count stepper
 *   – Original price, discount %, discount amount, final price per item
 *   – Order summary: subtotal, total discount, final payable
 *   – Proceed to Checkout CTA
 */
import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, ShoppingBag, Users, Tag, ChevronDown, ChevronUp, MapPin, Clock } from 'lucide-react'
import { useCart, PEOPLE_MIN, PEOPLE_MAX, getRestaurantSlabs } from '../../context/CartContext'
import { useDeliveryLocation } from '../../context/LocationContext'
import { getRestaurantById } from '../../data/restaurants'
import './ordering.css'

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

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

// ─── People stepper (reused from FoodItem context) ───────────────────────────
function PeopleCountStepper({ count, onChange, min = PEOPLE_MIN, max = PEOPLE_MAX, small }) {
  return (
    <div className={`people-stepper${small ? ' people-stepper--small' : ''}`}>
      <button
        className="people-stepper__btn"
        onClick={() => onChange(count - 1)}
        disabled={count <= min}
        aria-label="Decrease people count"
      >−</button>
      <span className="people-stepper__count">{count}</span>
      <button
        className="people-stepper__btn"
        onClick={() => onChange(count + 1)}
        disabled={count >= max}
        aria-label="Increase people count"
      >+</button>
    </div>
  )
}

// ─── Single cart item row ─────────────────────────────────────────────────────
function CartItemRow({ item, restaurantId }) {
  const { updatePeopleCount, removeFromCart } = useCart()
  const [showBreakdown, setShowBreakdown] = useState(false)

  const pc = item.peopleCount || item.quantity
  const pct = item.pct || 0
  const itemSubtotal = item.itemSubtotal || (item.price * item.quantity)
  const discountAmt = item.discountAmount || 0
  const finalPrice = item.finalPrice || itemSubtotal

  return (
    <article className="cart-item cart-item--v2">
      {item.image && (
        <img src={item.image} alt={item.name} className="cart-item__img" loading="lazy" />
      )}

      <div className="cart-item__info cart-item__info--v2">
        <div className="cart-item__header">
          <VegBadge isVeg={item.isVeg} />
          <h3 className="cart-item__name">{item.name}</h3>
        </div>
        <p className="cart-item__unit-price">{formatINR(item.price)} per serving</p>

        {/* People stepper */}
        <div className="cart-item__people-row">
          <span className="cart-item__people-label">
            <Users size={12} />
            People
          </span>
          <PeopleCountStepper
            count={pc}
            onChange={(n) => updatePeopleCount(item.id, n)}
            small
          />
        </div>

        {/* Discount toggle */}
        <button
          className="cart-item__breakdown-toggle"
          onClick={() => setShowBreakdown(v => !v)}
          aria-expanded={showBreakdown}
        >
          <Tag size={11} />
          {pct > 0 ? `${pct}% bulk discount` : 'No discount'}
          {showBreakdown ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>

        {showBreakdown && (
          <div className="cart-item__breakdown">
            <div className="cart-item__breakdown-row">
              <span>Quantity</span>
              <span>{pc} servings</span>
            </div>
            <div className="cart-item__breakdown-row">
              <span>Price × qty</span>
              <span>{formatINR(itemSubtotal)}</span>
            </div>
            {pct > 0 && (
              <div className="cart-item__breakdown-row cart-item__breakdown-row--discount">
                <span>Discount ({pct}%)</span>
                <span>−{formatINR(discountAmt)}</span>
              </div>
            )}
            <div className="cart-item__breakdown-row cart-item__breakdown-row--final">
              <span>Item total</span>
              <span>{formatINR(finalPrice)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="cart-item__right">
        {pct > 0 ? (
          <div className="cart-item__price-stack">
            <span className="cart-item__price-original">{formatINR(itemSubtotal)}</span>
            <span className="cart-item__price-final">{formatINR(finalPrice)}</span>
            <span className="cart-item__price-badge">{pct}% OFF</span>
          </div>
        ) : (
          <span className="cart-item__price-final">{formatINR(finalPrice)}</span>
        )}
        <button
          className="cart-item__remove"
          onClick={() => removeFromCart(item.id)}
          aria-label={`Remove ${item.name}`}
          title="Remove item"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  )
}

// ─── Delivery info (Phase 4) ─────────────────────────────────────────────────
function DeliveryInfo({ restaurant }) {
  const { location } = useDeliveryLocation()

  return (
    <div className="cart-delivery-info">
      <div className="cart-delivery-info__title">
        <MapPin size={12} /> Delivery Information
      </div>
      <div className="cart-delivery-info__row">
        <span>Deliver to</span>
        <span>{location.label}</span>
      </div>
      {restaurant?.deliveryTime ? (
        <div className="cart-delivery-info__row">
          <span>Normal ETA</span>
          <span style={{ color: '#FC8019', fontWeight: 600 }}>
            <Clock size={11} style={{ display: 'inline', marginRight: 3 }} />
            {restaurant.deliveryTime}
          </span>
        </div>
      ) : restaurant?.deliveryTimeRange ? (
        <div className="cart-delivery-info__row">
          <span>Normal ETA</span>
          <span style={{ color: '#FC8019', fontWeight: 600 }}>{restaurant.deliveryTimeRange}</span>
        </div>
      ) : (
        <div className="cart-delivery-info__row">
          <span>Normal ETA</span>
          <span style={{ color: '#93959F', fontStyle: 'italic' }}>Not available for this restaurant</span>
        </div>
      )}
      {restaurant?.distanceKm && (
        <div className="cart-delivery-info__row">
          <span>Distance</span>
          <span>{restaurant.distanceKm} km</span>
        </div>
      )}
      <div className="cart-delivery-info__row">
        <span>Bulk order ETA</span>
        <span style={{ color: '#686b78', fontStyle: 'italic' }}>To be confirmed by restaurant</span>
      </div>
      <div className="cart-delivery-info__bulk-note">
        ℹ️ Bulk order delivery times are confirmed by the restaurant and may differ from the standard ETA above.
      </div>
    </div>
  )
}

// ─── Order summary ────────────────────────────────────────────────────────────
function OrderSummary({ totals, cartItems, restaurant }) {
  const slabs = restaurant ? getRestaurantSlabs(restaurant.id) : null

  return (
    <aside className="cart-order-summary" aria-label="Order summary">
      <div className="cart-order-summary__header">
        <h2 className="cart-order-summary__title">Order Summary</h2>
      </div>

      <div className="cart-order-summary__body">
        {/* Item breakdown */}
        {totals.items.map((item) => (
          <div className="cart-order-summary__row" key={item.id}>
            <span style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.name} ×{item.quantity}
            </span>
            <span>
              {item.pct > 0 ? (
                <span style={{ color: '#267E3E', fontWeight: 600 }}>
                  {formatINR(item.finalPrice)}
                  <span style={{ color: '#93959F', fontWeight: 400, fontSize: '0.75rem', marginLeft: 4 }}>
                    ({item.pct}% off)
                  </span>
                </span>
              ) : formatINR(item.finalPrice)}
            </span>
          </div>
        ))}

        <div className="cart-order-summary__divider" />

        <div className="cart-order-summary__row">
          <span>Items subtotal</span>
          <span>{formatINR(totals.subtotal)}</span>
        </div>

        {totals.totalDiscount > 0 && (
          <div className="cart-order-summary__row cart-order-summary__row--discount">
            <span>🏷️ Total discount</span>
            <span>−{formatINR(totals.totalDiscount)}</span>
          </div>
        )}

        <div className="cart-order-summary__row cart-order-summary__row--total">
          <span>Total payable</span>
          <span>{formatINR(totals.finalTotal)}</span>
        </div>

        {totals.totalDiscount > 0 && (
          <div className="cart-order-summary__savings">
            🎉 You save {formatINR(totals.totalDiscount)} on this order!
          </div>
        )}
      </div>

      {/* Bulk slab reference */}
      {slabs && (
        <div className="cart-order-summary__slabs">
          <div className="cart-order-summary__slabs-title">
            <Tag size={12} /> Bulk discount slabs for this restaurant
          </div>
          <div className="cart-order-summary__slabs-row">
            <span>10–19 people</span><span>{slabs.slab10to19}% OFF</span>
          </div>
          <div className="cart-order-summary__slabs-row">
            <span>20–29 people</span><span>{slabs.slab20to29}% OFF</span>
          </div>
          <div className="cart-order-summary__slabs-row cart-order-summary__slabs-row--top">
            <span>30–50 people</span><span>{slabs.slab30to50}% OFF</span>
          </div>
        </div>
      )}

      {/* Phase 4 — Delivery information */}
      <DeliveryInfo restaurant={restaurant} />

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
  const { cartItems, cartRestaurantId, clearCart, getCartTotals, getTotalItems } = useCart()
  const [confirmClear, setConfirmClear] = useState(false)

  const restaurant = cartRestaurantId ? getRestaurantById(cartRestaurantId) : null
  const totals = getCartTotals()
  const totalPeople = getTotalItems()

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
        <header className="cart-page__header">
          <h1 className="cart-page__heading">Your Cart</h1>
          <p className="cart-page__subheading">
            {cartItems.length} dish{cartItems.length !== 1 ? 'es' : ''} · {totalPeople} total servings ·{' '}
            {restaurant ? restaurant.name : 'Live restaurant'}
          </p>
        </header>

        <div className="cart-page__grid">
          {/* Left: items */}
          <div>
            {/* Restaurant bar */}
            {restaurant && (
              <div className="cart-restaurant-bar">
                <img src={restaurant.image} alt={restaurant.name} className="cart-restaurant-bar__img" />
                <div className="cart-restaurant-bar__info">
                  <div className="cart-restaurant-bar__name">{restaurant.name}</div>
                  <div className="cart-restaurant-bar__sub">{restaurant.cuisine}</div>
                </div>

                {!confirmClear ? (
                  <button className="cart-restaurant-bar__clear" onClick={() => setConfirmClear(true)}>
                    Clear Cart
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      style={{ fontSize:'0.8rem', fontWeight:600, color:'#fff', background:'#c53030',
                        padding:'6px 12px', borderRadius:6, border:'none', cursor:'pointer' }}
                      onClick={() => { clearCart(); setConfirmClear(false) }}
                    >
                      Yes, clear
                    </button>
                    <button
                      style={{ fontSize:'0.8rem', fontWeight:600, color:'#282C3F', background:'#E9E9EB',
                        padding:'6px 12px', borderRadius:6, border:'none', cursor:'pointer' }}
                      onClick={() => setConfirmClear(false)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}

            {!restaurant && cartItems.length > 0 && (
              <div className="cart-restaurant-bar" style={{ justifyContent: 'space-between' }}>
                <div className="cart-restaurant-bar__info">
                  <div className="cart-restaurant-bar__name">Live Restaurant Order</div>
                  <div className="cart-restaurant-bar__sub">Via Swiggy MCP</div>
                </div>
                {!confirmClear ? (
                  <button className="cart-restaurant-bar__clear" onClick={() => setConfirmClear(true)}>
                    Clear Cart
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{ fontSize:'0.8rem', fontWeight:600, color:'#fff', background:'#c53030',
                      padding:'6px 12px', borderRadius:6, border:'none', cursor:'pointer' }}
                      onClick={() => { clearCart(); setConfirmClear(false) }}
                    >Yes, clear</button>
                    <button style={{ fontSize:'0.8rem', fontWeight:600, color:'#282C3F', background:'#E9E9EB',
                      padding:'6px 12px', borderRadius:6, border:'none', cursor:'pointer' }}
                      onClick={() => setConfirmClear(false)}
                    >Cancel</button>
                  </div>
                )}
              </div>
            )}

            {totals.items.map((item) => (
              <CartItemRow key={item.id} item={item} restaurantId={cartRestaurantId} />
            ))}
          </div>

          {/* Right: order summary */}
          <OrderSummary totals={totals} cartItems={cartItems} restaurant={restaurant} />
        </div>
      </div>
    </div>
  )
}
