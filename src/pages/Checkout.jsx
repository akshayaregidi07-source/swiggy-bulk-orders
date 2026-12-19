/**
 * STUB – Checkout page
 * Owner: Yasasvi (feature/checkout-scheduling)
 *
 * Replace this entire file with your Checkout implementation.
 *
 * INTEGRATION NOTES FOR YASASVI:
 *   Import CartContext to read cart state:
 *     import { useCart } from '../context/CartContext'
 *     const { cartItems, cartRestaurantId, getCartSubtotal, getTotalItems } = useCart()
 *
 *   Cart data shape of each item:
 *     { id, name, price, image, isVeg, quantity, restaurantId }
 *
 *   getCartSubtotal() returns the raw food subtotal in INR (before discounts).
 *   Likitha's discount component should sit between the subtotal and the final total here.
 */
import React from 'react'

export default function Checkout() {
  return (
    <main style={{ padding: '80px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', color: '#282C3F', marginBottom: '12px' }}>
        🧾 Checkout
      </h1>
      <p style={{ color: '#686b78' }}>
        Yasasvi's module — Scheduling, Checkout &amp; Order Confirmation
      </p>
    </main>
  )
}
