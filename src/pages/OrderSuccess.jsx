/**
 * OrderSuccess.jsx – Order confirmation screen
 * Owner: Yasasvi (feature/checkout-scheduling) – replace with full implementation.
 *
 * Integration: Shows Likitha's pricing breakdown for the confirmed order.
 * Order data is passed via router state and also saved in LocalStorage.
 */
import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CheckCircle2, Package } from 'lucide-react'
import { formatINR } from '../utils/pricing'

export default function OrderSuccess() {
  const { state }  = useLocation()
  const navigate   = useNavigate()
  const [order, setOrder] = useState(state?.order ?? null)

  useEffect(() => {
    if (!order) {
      const saved = localStorage.getItem('swiggy_bulk_last_order')
      if (saved) setOrder(JSON.parse(saved))
    }
  }, [order])

  if (!order) {
    return (
      <main style={{ padding: '80px 24px', textAlign: 'center' }}>
        <p style={{ color: '#686b78' }}>No order found.{' '}
          <button onClick={() => navigate('/')} style={{ color: '#FC8019', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>
            Go home
          </button>
        </p>
      </main>
    )
  }

  const { orderId, items, numberOfPeople, pricing, customer } = order

  const row = (label, value, highlight) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 8 }}>
      <span style={{ color: highlight ? '#267E3E' : '#686b78' }}>{label}</span>
      <span style={{ fontWeight: highlight ? 700 : 600, color: highlight ? '#267E3E' : '#282C3F' }}>{value}</span>
    </div>
  )

  return (
    <main style={{ padding: '32px 16px 80px', maxWidth: 480, margin: '0 auto' }}>
      <div style={{ background: '#fff', border: '1px solid #E9E9EB', borderRadius: 16, padding: 24 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <CheckCircle2 size={56} color="#267E3E" style={{ margin: '0 auto 12px' }} />
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 6 }}>Order Placed!</h1>
          <p style={{ color: '#686b78', marginBottom: 12 }}>Your bulk order has been confirmed.</p>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: '#fff3ea', color: '#FC8019', borderRadius: 20, padding: '6px 16px', fontSize: '0.88rem',
          }}>
            <Package size={15} /> Order ID: <strong>{orderId}</strong>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #E9E9EB', marginBottom: 20 }} />

        {/* Customer & delivery */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
          {[
            ['Delivery To',         [customer?.name, customer?.phone, customer?.address]],
            ['Scheduled Delivery',  [customer?.date, customer?.time]],
            ['People',              [numberOfPeople]],
          ].map(([title, lines]) => (
            <div key={title}>
              <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#686b78', letterSpacing: '0.05em', marginBottom: 4 }}>{title}</p>
              {lines.filter(Boolean).map((l, i) => (
                <p key={i} style={{ fontSize: '0.88rem', lineHeight: 1.5 }}>{l}</p>
              ))}
            </div>
          ))}
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #E9E9EB', marginBottom: 16 }} />

        {/* Items */}
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 10 }}>Items Ordered</h3>
        {items?.map(item => (
          <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 6 }}>
            <span>{item.name} × {item.quantity}</span>
            <span style={{ fontWeight: 600 }}>{formatINR(item.price * item.quantity)}</span>
          </div>
        ))}

        <hr style={{ border: 'none', borderTop: '1px solid #E9E9EB', margin: '16px 0' }} />

        {/* Pricing */}
        {row('Food subtotal', formatINR(pricing.originalAmount))}
        {row(`Bulk discount (${pricing.discountPercent})`, `− ${formatINR(pricing.discountAmount)}`, true)}
        <hr style={{ border: 'none', borderTop: '2px dashed #E9E9EB', margin: '10px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: 800, marginBottom: 10 }}>
          <span>Total paid</span>
          <span>{formatINR(pricing.finalAmount)}</span>
        </div>
        {pricing.savings > 0 && (
          <div style={{ background: '#e8f5ed', color: '#267E3E', borderRadius: 8, padding: '10px 14px', fontSize: '0.88rem', textAlign: 'center' }}>
            🎉 You saved {formatINR(pricing.savings)} with the {pricing.discountPercent} bulk discount!
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, marginTop: 24, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={() => navigate('/')} style={{
            background: '#FC8019', color: '#fff', border: 'none',
            padding: '10px 24px', borderRadius: 8, fontWeight: 700, cursor: 'pointer',
          }}>Back to Home</button>
          <button onClick={() => navigate('/bulk-orders')} style={{
            background: 'transparent', color: '#FC8019', border: '2px solid #FC8019',
            padding: '10px 24px', borderRadius: 8, fontWeight: 700, cursor: 'pointer',
          }}>Order Again</button>
        </div>
      </div>
    </main>
  )
}
