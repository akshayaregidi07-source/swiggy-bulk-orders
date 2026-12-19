/**
 * Checkout.jsx
 * STUB – Owner: Yasasvi (feature/checkout-scheduling)
 *
 * Integration: Likitha's PricingBreakdown is included in the order summary
 * so pricing is consistent across cart and checkout.
 *
 * INTEGRATION NOTES FOR YASASVI:
 *   Import CartContext to read cart state:
 *     import { useCart } from '../context/CartContext'
 *     const { cartItems, cartRestaurantId, getCartSubtotal, getTotalItems, numberOfPeople } = useCart()
 *
 *   Cart data shape of each item:
 *     { id, name, price, image, isVeg, quantity, restaurantId }
 *
 *   getCartSubtotal() returns the raw food subtotal in INR (before discounts).
 *   Use calculateBulkPricing(subtotal, numberOfPeople) from utils/pricing.js
 *   to get the discounted final amount.
 *   Render <PricingBreakdown pricing={pricing} numberOfPeople={numberOfPeople} />
 *   in your order summary.
 */
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { calculateBulkPricing, formatINR } from '../utils/pricing'
import PricingBreakdown from '../features/discounts/PricingBreakdown'

export default function Checkout() {
  const { cartItems, getCartSubtotal, numberOfPeople, clearCart, cartRestaurantId } = useCart()
  const navigate  = useNavigate()
  const subtotal  = getCartSubtotal()
  const pricing   = calculateBulkPricing(subtotal, numberOfPeople)

  const [form, setForm] = useState({ name: '', phone: '', address: '', date: '', time: '' })
  const [errors, setErrors] = useState({})

  const today = new Date().toISOString().split('T')[0]

  const validate = () => {
    const e = {}
    if (!form.name.trim())    e.name    = 'Name is required'
    if (!form.phone.trim())   e.phone   = 'Phone number is required'
    if (!form.address.trim()) e.address = 'Delivery address is required'
    if (!form.date)           e.date    = 'Please select a delivery date'
    if (!form.time)           e.time    = 'Please select a delivery time'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    const orderId = 'SBO' + Date.now().toString().slice(-8)
    const order = {
      orderId,
      restaurant: cartRestaurantId,
      items:      cartItems,
      numberOfPeople,
      pricing,
      customer:   form,
      placedAt:   new Date().toISOString(),
    }
    localStorage.setItem('swiggy_bulk_last_order', JSON.stringify(order))
    clearCart()
    navigate('/order-success', { state: { order } })
  }

  if (cartItems.length === 0) {
    return (
      <main style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2rem', color: '#282C3F', marginBottom: '12px' }}>🛒 Checkout</h1>
        <p style={{ color: '#686b78', marginBottom: 16 }}>Your cart is empty.</p>
        <a href="/bulk-orders" style={{ color: '#FC8019', fontWeight: 700 }}>Browse Restaurants</a>
      </main>
    )
  }

  const inputStyle = (name) => ({
    display: 'block', width: '100%',
    padding: '10px 12px', marginTop: 4, marginBottom: errors[name] ? 2 : 12,
    border: `1px solid ${errors[name] ? '#c53030' : '#E9E9EB'}`,
    borderRadius: 8, fontFamily: 'inherit', fontSize: '0.9rem', outline: 'none',
  })
  const labelStyle = { fontSize: '0.85rem', fontWeight: 600, color: '#686b78' }
  const errorStyle = { fontSize: '0.78rem', color: '#c53030', marginBottom: 10, display: 'block' }

  return (
    <main style={{ padding: '24px 16px 80px', maxWidth: 480, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 20 }}>Checkout</h1>

      <form onSubmit={handleSubmit} noValidate>
        {/* Customer details */}
        <section style={{ background: '#fff', border: '1px solid #E9E9EB', borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>Customer Details</h2>
          <label style={labelStyle}>Full Name</label>
          <input style={inputStyle('name')} value={form.name} placeholder="Your name"
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          {errors.name && <span style={errorStyle}>{errors.name}</span>}

          <label style={labelStyle}>Phone Number</label>
          <input style={inputStyle('phone')} type="tel" value={form.phone} placeholder="+91 XXXXX XXXXX"
            onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
          {errors.phone && <span style={errorStyle}>{errors.phone}</span>}
        </section>

        {/* Address */}
        <section style={{ background: '#fff', border: '1px solid #E9E9EB', borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>Delivery Address</h2>
          <label style={labelStyle}>Address</label>
          <textarea style={{ ...inputStyle('address'), resize: 'vertical' }} rows={3}
            value={form.address} placeholder="Door no, street, area, city"
            onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
          {errors.address && <span style={errorStyle}>{errors.address}</span>}
        </section>

        {/* Scheduling */}
        <section style={{ background: '#fff', border: '1px solid #E9E9EB', borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>Schedule Delivery</h2>
          <label style={labelStyle}>Delivery Date</label>
          <input style={inputStyle('date')} type="date" min={today} value={form.date}
            onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
          {errors.date && <span style={errorStyle}>{errors.date}</span>}

          <label style={labelStyle}>Preferred Time</label>
          <input style={inputStyle('time')} type="time" value={form.time}
            onChange={e => setForm(p => ({ ...p, time: e.target.value }))} />
          {errors.time && <span style={errorStyle}>{errors.time}</span>}
        </section>

        {/* Order summary with Likitha's PricingBreakdown */}
        <section style={{ background: '#fff', border: '1px solid #E9E9EB', borderRadius: 12, padding: 16, marginBottom: 16 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 12 }}>Order Summary</h2>
          {cartItems.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 6 }}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontWeight: 600 }}>{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
          <div style={{ marginTop: 12 }}>
            <PricingBreakdown pricing={pricing} numberOfPeople={numberOfPeople} />
          </div>
        </section>

        <button type="submit" style={{
          width: '100%', padding: '14px', background: '#FC8019', color: '#fff',
          border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '1rem', cursor: 'pointer',
        }}>
          Place Order
        </button>
      </form>
    </main>
  )
}
