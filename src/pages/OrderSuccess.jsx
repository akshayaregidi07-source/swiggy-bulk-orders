/**
 * OrderSuccess – /order-success
 * Shows order confirmation with the order ID, amount paid and savings.
 */
import React from 'react'
import { useLocation, Link } from 'react-router-dom'
import { CheckCircle, Tag } from 'lucide-react'

function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(amount)
}

export default function OrderSuccess() {
  const { state } = useLocation()
  const {
    orderId        = `SBO${Date.now().toString().slice(-8)}`,
    restaurantName = 'Restaurant',
    totalPaid      = 0,
    paymentMethod  = 'Selected method',
    totalSaved     = 0,
    itemCount      = 0,
  } = state || {}

  return (
    <main style={{
      minHeight: '100vh', background: '#F7F7F7',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '40px 24px',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, border: '1px solid #E9E9EB',
        padding: '40px 32px', maxWidth: 420, width: '100%',
        textAlign: 'center', boxShadow: '0 8px 32px rgba(40,44,63,0.1)',
      }}>
        <div style={{ marginBottom: 20 }}>
          <CheckCircle size={64} color="#267E3E" strokeWidth={1.5} />
        </div>

        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#282C3F', marginBottom: 6 }}>
          Order Confirmed!
        </h1>
        <p style={{ color: '#686b78', fontSize: '0.9rem', marginBottom: 24 }}>
          Your bulk order from <strong>{restaurantName}</strong> has been placed successfully.
        </p>

        {/* Order details */}
        <div style={{
          background: '#F7F7F7', borderRadius: 12, padding: '16px 20px',
          marginBottom: 20, textAlign: 'left',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: '#686b78', fontSize: '0.85rem' }}>Order ID</span>
            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#282C3F' }}>{orderId}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: '#686b78', fontSize: '0.85rem' }}>Items</span>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#282C3F' }}>
              {itemCount} dish{itemCount !== 1 ? 'es' : ''}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ color: '#686b78', fontSize: '0.85rem' }}>Payment</span>
            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#282C3F' }}>{paymentMethod}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px dashed #E9E9EB' }}>
            <span style={{ color: '#282C3F', fontWeight: 700, fontSize: '0.95rem' }}>Total paid</span>
            <span style={{ fontWeight: 800, fontSize: '1rem', color: '#282C3F' }}>{formatINR(totalPaid)}</span>
          </div>
        </div>

        {totalSaved > 0 && (
          <div style={{
            background: '#e8f5e9', borderRadius: 10, padding: '12px 16px',
            marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8,
            justifyContent: 'center',
          }}>
            <Tag size={16} color="#267E3E" />
            <span style={{ color: '#267E3E', fontWeight: 700, fontSize: '0.9rem' }}>
              You saved {formatINR(totalSaved)} with bulk discounts! 🎉
            </span>
          </div>
        )}

        <div style={{
          fontSize: '0.78rem', color: '#686b78',
          background: '#FFF8E1', borderRadius: 8, padding: '10px 14px',
          marginBottom: 24, lineHeight: 1.5,
        }}>
          🎓 <strong>Swiggy Food for Thought</strong> — This is a competition submission demo.
          No real order was placed.
        </div>

        <Link
          to="/bulk-orders"
          style={{
            display: 'block', background: '#FC8019', color: '#fff',
            padding: '14px', borderRadius: 10, fontWeight: 700,
            fontSize: '0.95rem', textDecoration: 'none',
            transition: 'background 0.15s',
          }}
        >
          Order Again
        </Link>
      </div>

      {/* ── Team credits ── */}
      <div style={{
        marginTop: 36, textAlign: 'center',
        borderTop: '1px solid #E9E9EB', paddingTop: 24,
        maxWidth: 420, width: '100%',
      }}>
        <p style={{
          fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: '#93959F', marginBottom: 10,
        }}>
          Built by Team
        </p>
        <div style={{
          display: 'flex', flexWrap: 'wrap',
          justifyContent: 'center', gap: '8px 20px',
        }}>
          {['Keerthana', 'Akshaya', 'Likitha', 'Yasasvi'].map((name) => (
            <span key={name} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontSize: '0.88rem', fontWeight: 600, color: '#282C3F',
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: '#FC8019', display: 'inline-block', flexShrink: 0,
              }} />
              {name}
            </span>
          ))}
        </div>
        <p style={{
          fontSize: '0.72rem', color: '#93959F', marginTop: 10,
        }}>
          Swiggy Food for Thought Hackathon
        </p>
      </div>

    </main>
  )
}
