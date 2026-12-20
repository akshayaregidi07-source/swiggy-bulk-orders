/**
 * Checkout page – /checkout
 * Phase 5: Payment method selection + order summary with per-item discounts.
 *
 * PAYMENT SECURITY NOTE:
 * This is a demonstration payment UI. No real payment processing occurs.
 * No card numbers, CVVs, UPI PINs or banking credentials are stored.
 * For production, integrate with a PCI-compliant gateway (Razorpay, PayU, etc.)
 */
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart, getRestaurantSlabs } from '../context/CartContext'
import { useDeliveryLocation } from '../context/LocationContext'
import { getRestaurantById } from '../data/restaurants'
import {
  CreditCard, Smartphone, Landmark, Wallet, Truck,
  CheckCircle, ChevronDown, ChevronUp, ChevronLeft, Tag, Shield, MapPin, Clock
} from 'lucide-react'
import './Checkout.css'

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

// ─── Payment method definitions ───────────────────────────────────────────────
const PAYMENT_METHODS = [
  {
    id: 'upi',
    label: 'UPI',
    icon: <Smartphone size={20} />,
    desc: 'Google Pay, PhonePe, Paytm & more',
    sub: [
      { id: 'gpay',   label: 'Google Pay',  emoji: '🟢' },
      { id: 'phonepe', label: 'PhonePe',    emoji: '🟣' },
      { id: 'paytm',  label: 'Paytm',       emoji: '🔵' },
      { id: 'other',  label: 'Other UPI ID', emoji: '📱' },
    ],
  },
  {
    id: 'card_credit',
    label: 'Credit Card',
    icon: <CreditCard size={20} />,
    desc: 'Visa, Mastercard, RuPay, Amex',
  },
  {
    id: 'card_debit',
    label: 'Debit Card',
    icon: <CreditCard size={20} />,
    desc: 'All major bank cards accepted',
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    icon: <Landmark size={20} />,
    desc: 'All major banks',
    banks: ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'BOB', 'Other'],
  },
  {
    id: 'wallet',
    label: 'Digital Wallet',
    icon: <Wallet size={20} />,
    desc: 'Swiggy Money, Amazon Pay, Mobikwik',
    wallets: ['Swiggy Money', 'Amazon Pay', 'Mobikwik', 'Freecharge'],
  },
  {
    id: 'cod',
    label: 'Cash on Delivery',
    icon: <Truck size={20} />,
    desc: 'Pay in cash when your order arrives',
  },
]

// ─── UPI input form ───────────────────────────────────────────────────────────
function UpiForm({ sub, selectedSub, onSelectSub, upiId, onUpiId }) {
  return (
    <div className="checkout-pm-detail">
      <div className="checkout-pm-upi-grid">
        {sub.map((s) => (
          <button
            key={s.id}
            className={`checkout-pm-upi-btn${selectedSub === s.id ? ' checkout-pm-upi-btn--active' : ''}`}
            onClick={() => onSelectSub(s.id)}
            type="button"
          >
            <span>{s.emoji}</span>
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      {selectedSub === 'other' && (
        <div className="checkout-field">
          <label className="checkout-label">UPI ID</label>
          <input
            className="checkout-input"
            type="text"
            placeholder="yourname@upi"
            value={upiId}
            onChange={(e) => onUpiId(e.target.value)}
          />
        </div>
      )}
      <div className="checkout-pm-demo-note">
        <Shield size={12} />
        Demo mode — no real payment processed
      </div>
    </div>
  )
}

// ─── Card input form ──────────────────────────────────────────────────────────
function CardForm({ cardType }) {
  return (
    <div className="checkout-pm-detail">
      <div className="checkout-pm-demo-note checkout-pm-demo-note--warn">
        <Shield size={12} />
        Enter test card details only. No real transaction will occur.
      </div>
      <div className="checkout-field">
        <label className="checkout-label">Card Number</label>
        <input className="checkout-input" type="text" placeholder="4111 1111 1111 1111"
          maxLength={19} readOnly defaultValue="" />
      </div>
      <div className="checkout-field-row">
        <div className="checkout-field">
          <label className="checkout-label">Expiry</label>
          <input className="checkout-input" type="text" placeholder="MM / YY" maxLength={7} readOnly />
        </div>
        <div className="checkout-field">
          <label className="checkout-label">CVV</label>
          <input className="checkout-input" type="password" placeholder="•••" maxLength={4} readOnly />
        </div>
      </div>
      <div className="checkout-field">
        <label className="checkout-label">Name on Card</label>
        <input className="checkout-input" type="text" placeholder="As printed on card" readOnly />
      </div>
    </div>
  )
}

// ─── Net banking selector ─────────────────────────────────────────────────────
function NetBankingForm({ banks, selectedBank, onSelectBank }) {
  return (
    <div className="checkout-pm-detail">
      <div className="checkout-pm-banks">
        {banks.map((b) => (
          <button
            key={b}
            className={`checkout-pm-bank-btn${selectedBank === b ? ' checkout-pm-bank-btn--active' : ''}`}
            onClick={() => onSelectBank(b)}
            type="button"
          >
            {b}
          </button>
        ))}
      </div>
      <div className="checkout-pm-demo-note">
        <Shield size={12} />
        Demo mode — no real payment processed
      </div>
    </div>
  )
}

// ─── Wallet selector ──────────────────────────────────────────────────────────
function WalletForm({ wallets, selectedWallet, onSelectWallet }) {
  return (
    <div className="checkout-pm-detail">
      <div className="checkout-pm-banks">
        {wallets.map((w) => (
          <button
            key={w}
            className={`checkout-pm-bank-btn${selectedWallet === w ? ' checkout-pm-bank-btn--active' : ''}`}
            onClick={() => onSelectWallet(w)}
            type="button"
          >
            {w}
          </button>
        ))}
      </div>
      <div className="checkout-pm-demo-note">
        <Shield size={12} />
        Demo mode — no real payment processed
      </div>
    </div>
  )
}

// ─── Order item row in summary ────────────────────────────────────────────────
function OrderItemRow({ item }) {
  const [expanded, setExpanded] = useState(false)
  const pct = item.pct || 0
  const finalPrice = item.finalPrice || (item.price * item.quantity)
  const subtotal = item.itemSubtotal || (item.price * item.quantity)

  return (
    <div className="checkout-order-item">
      <div className="checkout-order-item__main">
        <div className="checkout-order-item__veg-wrap">
          <span className={`checkout-veg-dot ${item.isVeg ? 'checkout-veg-dot--veg' : 'checkout-veg-dot--nonveg'}`}>
            <span className="checkout-veg-dot__inner" />
          </span>
        </div>
        <div className="checkout-order-item__info">
          <span className="checkout-order-item__name">{item.name}</span>
          <span className="checkout-order-item__meta">
            {item.quantity} serving{item.quantity !== 1 ? 's' : ''} · {item.quantity} people
            {pct > 0 && <span className="checkout-order-item__badge"> {pct}% OFF</span>}
          </span>
        </div>
        <div className="checkout-order-item__price-wrap">
          {pct > 0 && (
            <span className="checkout-order-item__original">{formatINR(subtotal)}</span>
          )}
          <span className="checkout-order-item__final">{formatINR(finalPrice)}</span>
        </div>
        <button className="checkout-order-item__toggle" onClick={() => setExpanded(v => !v)}>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
      {expanded && (
        <div className="checkout-order-item__breakdown">
          <span>{formatINR(item.price)} × {item.quantity}</span>
          {pct > 0 && (
            <span className="checkout-breakdown-discount">
              −{formatINR(item.discountAmount)} ({pct}% discount)
            </span>
          )}
          <span style={{ fontWeight: 700 }}>= {formatINR(finalPrice)}</span>
        </div>
      )}
    </div>
  )
}

// ─── Main Checkout ────────────────────────────────────────────────────────────
export default function Checkout() {
  const navigate = useNavigate()
  const { cartItems, cartRestaurantId, clearCart, getCartTotals } = useCart()
  const { location } = useDeliveryLocation()
  const totals = getCartTotals()
  const restaurant = cartRestaurantId ? getRestaurantById(cartRestaurantId) : null

  const [selectedMethod, setSelectedMethod] = useState(null)
  const [selectedSub, setSelectedSub]       = useState(null)
  const [upiId, setUpiId]                   = useState('')
  const [selectedBank, setSelectedBank]     = useState(null)
  const [selectedWallet, setSelectedWallet] = useState(null)
  const [nameOnOrder, setNameOnOrder]       = useState('')
  const [phone, setPhone]                   = useState('')
  const [placing, setPlacing]               = useState(false)
  const [errors, setErrors]                 = useState({})

  if (cartItems.length === 0) {
    return (
      <main style={{ padding:'80px 24px', textAlign:'center' }}>
        <h1 style={{ fontSize:'1.75rem', color:'#282C3F', marginBottom:12 }}>
          Your cart is empty
        </h1>
        <Link to="/bulk-orders" style={{
          background:'#FC8019', color:'#fff', padding:'10px 28px',
          borderRadius:8, fontWeight:600, textDecoration:'none'
        }}>
          Browse Restaurants
        </Link>
      </main>
    )
  }

  function validate() {
    const e = {}
    if (!nameOnOrder.trim()) e.name = 'Please enter your name'
    if (!phone.trim() || !/^\d{10}$/.test(phone.replace(/\s/g, '')))
      e.phone = 'Enter a valid 10-digit phone number'
    if (!selectedMethod) e.method = 'Please select a payment method'
    if (selectedMethod === 'upi' && !selectedSub) e.upi = 'Select a UPI option'
    if (selectedMethod === 'upi' && selectedSub === 'other' && !upiId.includes('@'))
      e.upiId = 'Enter a valid UPI ID (e.g. name@upi)'
    if (selectedMethod === 'netbanking' && !selectedBank) e.bank = 'Select a bank'
    if (selectedMethod === 'wallet' && !selectedWallet) e.wallet = 'Select a wallet'
    return e
  }

  function handlePlaceOrder() {
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) return

    setPlacing(true)
    // Simulate a brief processing delay, then navigate to success
    setTimeout(() => {
      clearCart()
      navigate('/order-success', {
        state: {
          orderId: `SBO${Date.now().toString().slice(-8)}`,
          restaurantName: restaurant?.name || 'Restaurant',
          totalPaid: totals.finalTotal,
          paymentMethod: PAYMENT_METHODS.find(m => m.id === selectedMethod)?.label,
          totalSaved: totals.totalDiscount,
          itemCount: cartItems.length,
        }
      })
    }, 1200)
  }

  const methodObj = PAYMENT_METHODS.find((m) => m.id === selectedMethod)

  return (
    <div className="checkout-page">
      {/* Header */}
      <nav className="checkout-nav">
        <button onClick={() => navigate('/cart')} className="checkout-nav__back">
          <ChevronLeft size={22} />
        </button>
        <h1 className="checkout-nav__title">Checkout</h1>
      </nav>

      <div className="checkout-body">
        {/* ── Left column ── */}
        <div className="checkout-left">

          {/* Contact */}
          <section className="checkout-section">
            <h2 className="checkout-section__title">Contact Details</h2>
            <div className="checkout-field">
              <label className="checkout-label">Full Name *</label>
              <input
                className={`checkout-input${errors.name ? ' checkout-input--error' : ''}`}
                type="text"
                placeholder="Your full name"
                value={nameOnOrder}
                onChange={(e) => { setNameOnOrder(e.target.value); setErrors((v) => ({ ...v, name: null })) }}
              />
              {errors.name && <span className="checkout-field-error">{errors.name}</span>}
            </div>
            <div className="checkout-field">
              <label className="checkout-label">Phone Number *</label>
              <input
                className={`checkout-input${errors.phone ? ' checkout-input--error' : ''}`}
                type="tel"
                placeholder="10-digit mobile number"
                maxLength={10}
                value={phone}
                onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '')); setErrors((v) => ({ ...v, phone: null })) }}
              />
              {errors.phone && <span className="checkout-field-error">{errors.phone}</span>}
            </div>
          </section>

          {/* Payment method */}
          <section className="checkout-section">
            <h2 className="checkout-section__title">Payment Method</h2>
            {errors.method && <div className="checkout-field-error" style={{marginBottom:12}}>{errors.method}</div>}

            <div className="checkout-pm-list">
              {PAYMENT_METHODS.map((pm) => (
                <div
                  key={pm.id}
                  className={`checkout-pm-row${selectedMethod === pm.id ? ' checkout-pm-row--active' : ''}`}
                  onClick={() => { setSelectedMethod(pm.id); setErrors((v) => ({ ...v, method: null })) }}
                  role="button" tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedMethod(pm.id)}
                >
                  <div className="checkout-pm-row__radio">
                    <div className={`checkout-radio${selectedMethod === pm.id ? ' checkout-radio--selected' : ''}`} />
                  </div>
                  <div className="checkout-pm-row__icon">{pm.icon}</div>
                  <div className="checkout-pm-row__info">
                    <span className="checkout-pm-row__label">{pm.label}</span>
                    <span className="checkout-pm-row__desc">{pm.desc}</span>
                  </div>
                  {selectedMethod === pm.id && <CheckCircle size={16} color="#267E3E" style={{ flexShrink:0 }} />}
                </div>
              ))}
            </div>

            {/* Sub-form for selected method */}
            {selectedMethod === 'upi' && methodObj?.sub && (
              <UpiForm
                sub={methodObj.sub}
                selectedSub={selectedSub}
                onSelectSub={(s) => { setSelectedSub(s); setErrors((v) => ({ ...v, upi: null })) }}
                upiId={upiId}
                onUpiId={(v) => { setUpiId(v); setErrors((v) => ({ ...v, upiId: null })) }}
              />
            )}
            {errors.upi && <span className="checkout-field-error">{errors.upi}</span>}
            {errors.upiId && <span className="checkout-field-error">{errors.upiId}</span>}

            {(selectedMethod === 'card_credit' || selectedMethod === 'card_debit') && (
              <CardForm cardType={selectedMethod} />
            )}

            {selectedMethod === 'netbanking' && methodObj?.banks && (
              <NetBankingForm
                banks={methodObj.banks}
                selectedBank={selectedBank}
                onSelectBank={(b) => { setSelectedBank(b); setErrors((v) => ({ ...v, bank: null })) }}
              />
            )}
            {errors.bank && <span className="checkout-field-error">{errors.bank}</span>}

            {selectedMethod === 'wallet' && methodObj?.wallets && (
              <WalletForm
                wallets={methodObj.wallets}
                selectedWallet={selectedWallet}
                onSelectWallet={(w) => { setSelectedWallet(w); setErrors((v) => ({ ...v, wallet: null })) }}
              />
            )}
            {errors.wallet && <span className="checkout-field-error">{errors.wallet}</span>}

            {selectedMethod === 'cod' && (
              <div className="checkout-pm-detail">
                <p style={{ fontSize:'0.85rem', color:'#686b78', lineHeight:1.6 }}>
                  Pay <strong>{formatINR(totals.finalTotal)}</strong> in cash when your order arrives.
                  Please keep exact change ready.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* ── Right column: order summary ── */}
        <aside className="checkout-summary">
          <div className="checkout-summary__header">
            <h2 className="checkout-summary__title">Order Summary</h2>
            {restaurant && (
              <span className="checkout-summary__restaurant">{restaurant.name}</span>
            )}
          </div>

          <div className="checkout-summary__items">
            {totals.items.map((item) => (
              <OrderItemRow key={item.id} item={item} />
            ))}
          </div>

          <div className="checkout-summary__totals">
            <div className="checkout-summary__row">
              <span>Items subtotal</span>
              <span>{formatINR(totals.subtotal)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="checkout-summary__row checkout-summary__row--discount">
                <span>
                  <Tag size={12} style={{ display:'inline', marginRight:4 }} />
                  Total discount
                </span>
                <span>−{formatINR(totals.totalDiscount)}</span>
              </div>
            )}
            <div className="checkout-summary__row checkout-summary__row--total">
              <span>Total payable</span>
              <span>{formatINR(totals.finalTotal)}</span>
            </div>
          </div>

          {totals.totalDiscount > 0 && (
            <div className="checkout-summary__savings">
              🎉 You save {formatINR(totals.totalDiscount)} on this order
            </div>
          )}

          {/* Slab reference */}
          {cartRestaurantId && (
            <div className="checkout-summary__slabs">
              <div className="checkout-summary__slabs-title">
                <Tag size={11} /> Bulk discount slabs applied
              </div>
              {(() => {
                const slabs = getRestaurantSlabs(cartRestaurantId)
                return (
                  <>
                    <div className="checkout-summary__slabs-row"><span>10–19 people</span><span>{slabs.slab10to19}% OFF</span></div>
                    <div className="checkout-summary__slabs-row"><span>20–29 people</span><span>{slabs.slab20to29}% OFF</span></div>
                    <div className="checkout-summary__slabs-row" style={{ color:'#FC8019' }}><span>30–50 people</span><span>{slabs.slab30to50}% OFF</span></div>
                  </>
                )
              })()}
            </div>
          )}

          {/* Phase 4 — Delivery information */}
          <div className="checkout-delivery-info">
            <div className="checkout-delivery-info__title">
              <MapPin size={11} /> Delivery
            </div>
            <div className="checkout-delivery-info__row">
              <span>Location</span>
              <span>{location.label}</span>
            </div>
            <div className="checkout-delivery-info__row">
              <span>Normal ETA</span>
              <span style={{ color: '#FC8019', fontWeight: 600 }}>
                {restaurant?.deliveryTime || restaurant?.deliveryTimeRange || 'Contact restaurant'}
              </span>
            </div>
            <div className="checkout-delivery-info__row">
              <span>Bulk order ETA</span>
              <span style={{ color: '#686b78', fontStyle: 'italic' }}>To be confirmed</span>
            </div>
            <p className="checkout-delivery-info__note">
              Bulk delivery time requires restaurant confirmation and is not guaranteed at checkout.
            </p>
          </div>

          {/* Demo notice */}
          <div className="checkout-demo-banner">            <Shield size={14} />
            <span>
              <strong>Demo Application</strong> — This is a Swiggy Food for Thought competition submission.
              No real payments are processed. No card or UPI data is stored.
            </span>
          </div>

          <button
            className={`checkout-place-btn${placing ? ' checkout-place-btn--loading' : ''}`}
            onClick={handlePlaceOrder}
            disabled={placing}
          >
            {placing
              ? '⏳ Processing…'
              : `Place Order · ${formatINR(totals.finalTotal)}`}
          </button>
        </aside>
      </div>
    </div>
  )
}
