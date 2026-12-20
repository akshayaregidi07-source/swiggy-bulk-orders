/**
 * FoodItem card
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Phase 2: Per-item people-count selector replaces global guest count.
 * Phase 3: Shows applicable bulk-discount for the selected people count.
 *
 * Props:
 *   item         {object}  food item from restaurants.js
 *   restaurantId {number|string}
 *   isLast       {boolean} removes bottom margin on last card in a category
 *   onConflict   {function}
 */
import React, { useState } from 'react'
import { Flame, Users, ChevronDown, ChevronUp, Tag } from 'lucide-react'
import { useCart, PEOPLE_MIN, PEOPLE_MAX, PEOPLE_DEFAULT, getDiscountPct, getRestaurantSlabs } from '../../context/CartContext'
import './ordering.css'

function VegDot({ isVeg }) {
  return (
    <div
      className={`food-item__veg-dot ${isVeg ? 'food-item__veg-dot--veg' : 'food-item__veg-dot--nonveg'}`}
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    >
      <span className="food-item__veg-dot-inner" />
    </div>
  )
}

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

// ─── Compact people-count stepper ─────────────────────────────────────────────
function PeopleCountStepper({ count, onChange, min = PEOPLE_MIN, max = PEOPLE_MAX }) {
  return (
    <div className="people-stepper" aria-label="People count stepper">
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

// ─── Discount badge shown on the item card ────────────────────────────────────
function DiscountBadge({ pct }) {
  if (!pct) return null
  return (
    <span className="food-item__discount-badge">
      <Tag size={9} />
      {pct}% OFF
    </span>
  )
}

// ─── Slab hint row: show all three slab percentages ──────────────────────────
function SlabHint({ restaurantId }) {
  const slabs = getRestaurantSlabs(restaurantId)
  if (!slabs.slab10to19 && !slabs.slab20to29 && !slabs.slab30to50) return null
  return (
    <div className="food-item__slab-hint">
      <span>10–19 ppl: <strong>{slabs.slab10to19}% off</strong></span>
      <span>20–29 ppl: <strong>{slabs.slab20to29}% off</strong></span>
      <span>30–50 ppl: <strong>{slabs.slab30to50}% off</strong></span>
    </div>
  )
}

export default function FoodItem({ item, restaurantId, isLast = false, onConflict }) {
  const { cartItems, addToCart, updatePeopleCount, removeFromCart } = useCart()

  const cartEntry = cartItems.find((c) => c.id === item.id)
  const isInCart = !!cartEntry

  // Local people count — used while selecting before ADD; after adding, synced from cart
  const [localPeople, setLocalPeople] = useState(cartEntry?.peopleCount || PEOPLE_DEFAULT)
  const [showSlabs, setShowSlabs] = useState(false)

  const activePeople = isInCart ? cartEntry.peopleCount : localPeople
  const discountPct = getDiscountPct(restaurantId, activePeople)
  const unitPrice = item.price
  const totalBeforeDiscount = unitPrice * activePeople
  const discountAmt = Math.round((totalBeforeDiscount * discountPct) / 100 * 100) / 100
  const finalTotal = Math.round((totalBeforeDiscount - discountAmt) * 100) / 100

  function handleLocalPeopleChange(newCount) {
    const clamped = Math.max(PEOPLE_MIN, Math.min(PEOPLE_MAX, newCount))
    setLocalPeople(clamped)
  }

  function handleAdd() {
    const result = addToCart(
      { id: item.id, name: item.name, price: item.price, image: item.image, isVeg: item.isVeg },
      restaurantId,
      localPeople
    )
    if (!result.success && result.conflict) {
      onConflict && onConflict()
    }
  }

  function handleCartPeopleChange(newCount) {
    const clamped = Math.max(PEOPLE_MIN, Math.min(PEOPLE_MAX, newCount))
    if (clamped < PEOPLE_MIN) {
      removeFromCart(item.id)
    } else {
      updatePeopleCount(item.id, clamped)
    }
  }

  const formattedPrice = formatINR(item.price)

  return (
    <article className={`food-item${isLast ? ' food-item--last' : ''}`}>
      <VegDot isVeg={item.isVeg} />

      {/* Text content */}
      <div className="food-item__content">
        {item.isPopular && (
          <div className="food-item__popular">
            <Flame size={11} />
            Popular
          </div>
        )}
        <h3 className="food-item__name">{item.name}</h3>
        {item.servingSize && <p className="food-item__serving">{item.servingSize}</p>}
        <p className="food-item__description">{item.description}</p>

        {/* Price row */}
        <div className="food-item__price-row">
          <span className="food-item__price">{formattedPrice}</span>
          {discountPct > 0 && <DiscountBadge pct={discountPct} />}
        </div>

        {/* Bulk offers toggle */}
        <button
          className="food-item__slab-toggle"
          onClick={() => setShowSlabs(v => !v)}
          aria-expanded={showSlabs}
        >
          <Tag size={11} />
          Bulk offers
          {showSlabs ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
        </button>
        {showSlabs && <SlabHint restaurantId={restaurantId} />}
      </div>

      {/* Image + controls */}
      <div className="food-item__right">
        <div className="food-item__img-wrapper">
          <img src={item.image} alt={item.name} className="food-item__img" loading="lazy" />
        </div>

        {!isInCart ? (
          /* ── Pre-add: people selector + ADD button ── */
          <div className="food-item__pre-add">
            <div className="food-item__people-label">
              <Users size={10} />
              <span>People</span>
            </div>
            <PeopleCountStepper
              count={localPeople}
              onChange={handleLocalPeopleChange}
            />
            <button
              className="food-item__add-btn"
              onClick={handleAdd}
              aria-label={`Add ${item.name} to cart`}
            >
              ADD
            </button>
          </div>
        ) : (
          /* ── In-cart: people stepper (qty mirrors) + pricing ── */
          <div className="food-item__in-cart">
            <div className="food-item__people-label">
              <Users size={10} />
              <span>People</span>
            </div>
            <PeopleCountStepper
              count={cartEntry.peopleCount}
              onChange={handleCartPeopleChange}
            />
            {discountPct > 0 ? (
              <div className="food-item__cart-price">
                <span className="food-item__cart-price--original">{formatINR(totalBeforeDiscount)}</span>
                <span className="food-item__cart-price--final">{formatINR(finalTotal)}</span>
              </div>
            ) : (
              <div className="food-item__cart-price">
                <span className="food-item__cart-price--final">{formatINR(totalBeforeDiscount)}</span>
              </div>
            )}
            <button
              className="food-item__remove-btn"
              onClick={() => removeFromCart(item.id)}
              aria-label={`Remove ${item.name}`}
            >
              Remove
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
