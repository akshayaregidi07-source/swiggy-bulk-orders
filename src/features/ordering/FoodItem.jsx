/**
 * FoodItem card
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Displays a single menu item with:
 *   – Veg / non-veg indicator
 *   – Image, name, description, price, serving size
 *   – Popular badge when applicable
 *   – Quantity controls: shows ADD button when qty=0, QuantitySelector when qty>0
 *
 * Props:
 *   item         {object}  food item from restaurants.js
 *   restaurantId {number}
 *   isLast       {boolean} removes bottom margin on last card in a category
 */
import React, { useState } from 'react'
import { Flame } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import QuantitySelector from './QuantitySelector'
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

export default function FoodItem({ item, restaurantId, isLast = false, onConflict }) {
  const { cartItems, addToCart, updateQuantity } = useCart()

  // Find this item's current quantity from the cart
  const cartEntry = cartItems.find((c) => c.id === item.id)
  const quantity = cartEntry ? cartEntry.quantity : 0

  // Local "pending add" quantity (the number shown on the ADD flow)
  const [pendingQty, setPendingQty] = useState(1)

  function handleAdd() {
    const result = addToCart(
      {
        id:    item.id,
        name:  item.name,
        price: item.price,
        image: item.image,
        isVeg: item.isVeg,
      },
      restaurantId,
      pendingQty
    )
    if (!result.success && result.conflict) {
      onConflict && onConflict()
    }
    setPendingQty(1) // reset for next time
  }

  function handleIncrease() {
    if (quantity === 0) {
      handleAdd()
    } else {
      updateQuantity(item.id, quantity + 1)
    }
  }

  function handleDecrease() {
    updateQuantity(item.id, quantity - 1)
    // updateQuantity with 0 removes the item — handled inside CartContext
  }

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(item.price)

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
        <p className="food-item__serving">{item.servingSize}</p>
        <p className="food-item__description">{item.description}</p>
        <p className="food-item__price">{formattedPrice}</p>
      </div>

      {/* Image + controls */}
      <div className="food-item__right">
        <div className="food-item__img-wrapper">
          <img
            src={item.image}
            alt={item.name}
            className="food-item__img"
            loading="lazy"
          />
        </div>

        {quantity === 0 ? (
          <button
            className="food-item__add-btn"
            onClick={handleAdd}
            aria-label={`Add ${item.name} to cart`}
          >
            ADD
          </button>
        ) : (
          <QuantitySelector
            quantity={quantity}
            onIncrease={handleIncrease}
            onDecrease={handleDecrease}
          />
        )}
      </div>
    </article>
  )
}
