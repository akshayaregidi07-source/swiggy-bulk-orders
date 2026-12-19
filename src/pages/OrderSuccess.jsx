/**
 * OrderSuccess.jsx – Order confirmation screen (Yasasvi's module stub).
 * Shows the final order details including Likitha's pricing breakdown.
 */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Package } from 'lucide-react';
import { formatINR } from '../utils/pricing';
import Button from '../components/Button';
import styles from './OrderSuccess.module.css';

export default function OrderSuccess() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [order, setOrder] = useState(state?.order ?? null);

  useEffect(() => {
    if (!order) {
      const saved = localStorage.getItem('swiggy_bulk_last_order');
      if (saved) setOrder(JSON.parse(saved));
    }
  }, [order]);

  if (!order) {
    return (
      <div className={styles.notFound}>
        <p>No order found. <button onClick={() => navigate('/')}>Go home</button></p>
      </div>
    );
  }

  const { orderId, restaurant, items, numberOfPeople, pricing, customer, placedAt } = order;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Success header */}
        <div className={styles.header}>
          <CheckCircle2 size={56} className={styles.checkIcon} />
          <h1 className={styles.title}>Order Placed!</h1>
          <p className={styles.subtitle}>Your bulk order has been confirmed.</p>
          <div className={styles.orderIdBadge}>
            <Package size={15} /> Order ID: <strong>{orderId}</strong>
          </div>
        </div>

        <div className={styles.divider} />

        {/* Details grid */}
        <div className={styles.grid}>
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Restaurant</h2>
            <p>{restaurant}</p>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Delivery To</h2>
            <p>{customer.name}</p>
            <p>{customer.phone}</p>
            <p>{customer.address}</p>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Scheduled Delivery</h2>
            <p>{customer.date}</p>
            <p>{customer.time}</p>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>People</h2>
            <p>{numberOfPeople}</p>
          </div>
        </div>

        {/* Items */}
        <div className={styles.itemsSection}>
          <h2 className={styles.sectionTitle}>Items Ordered</h2>
          {items.map((item) => (
            <div key={item.id} className={styles.itemRow}>
              <span>{item.name} × {item.quantity}</span>
              <span>{formatINR(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        {/* Pricing summary */}
        <div className={styles.pricingSection}>
          <div className={styles.pricingRow}>
            <span>Food subtotal</span>
            <span>{formatINR(pricing.originalAmount)}</span>
          </div>
          <div className={`${styles.pricingRow} ${styles.discountRow}`}>
            <span>Bulk discount ({pricing.discountPercent})</span>
            <span>− {formatINR(pricing.discountAmount)}</span>
          </div>
          <div className={styles.divider} />
          <div className={`${styles.pricingRow} ${styles.totalRow}`}>
            <span>Total paid</span>
            <span>{formatINR(pricing.finalAmount)}</span>
          </div>
          {pricing.savings > 0 && (
            <div className={styles.savings}>
              🎉 You saved {formatINR(pricing.savings)} with the bulk discount!
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <Button onClick={() => navigate('/')}>Back to Home</Button>
          <Button variant="outline" onClick={() => navigate('/bulk-orders')}>Order Again</Button>
        </div>
      </div>
    </div>
  );
}
