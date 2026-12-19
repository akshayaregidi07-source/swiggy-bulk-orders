/**
 * Checkout.jsx – Stub for Yasasvi's module.
 * Shows the order summary with Likitha's PricingBreakdown
 * so pricing is consistent across the entire flow.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { calculateBulkPricing, formatINR } from '../utils/pricing';
import PricingBreakdown from '../features/discounts/PricingBreakdown';
import Button from '../components/Button';
import styles from './Checkout.module.css';

export default function Checkout() {
  const { cart, subtotal, dispatch } = useCart();
  const navigate = useNavigate();
  const pricing = calculateBulkPricing(subtotal, cart.numberOfPeople);

  const [form, setForm] = useState({
    name: '', phone: '', address: '', date: '', time: '',
  });
  const [errors, setErrors] = useState({});

  const today = new Date().toISOString().split('T')[0];

  const validate = () => {
    const e = {};
    if (!form.name.trim())    e.name    = 'Name is required';
    if (!form.phone.trim())   e.phone   = 'Phone number is required';
    if (!form.address.trim()) e.address = 'Delivery address is required';
    if (!form.date)           e.date    = 'Please select a delivery date';
    if (!form.time)           e.time    = 'Please select a delivery time';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const orderId = 'SBO' + Date.now().toString().slice(-8);
    const order = {
      orderId,
      restaurant: cart.restaurantName,
      items: cart.items,
      numberOfPeople: cart.numberOfPeople,
      pricing,
      customer: form,
      placedAt: new Date().toISOString(),
    };
    localStorage.setItem('swiggy_bulk_last_order', JSON.stringify(order));
    dispatch({ type: 'CLEAR_CART' });
    navigate('/order-success', { state: { order } });
  };

  if (cart.items.length === 0 && !localStorage.getItem('swiggy_bulk_last_order')) {
    return (
      <div className={styles.empty}>
        <p>No items in cart. <a href="/bulk-orders">Browse restaurants</a></p>
      </div>
    );
  }

  const Field = ({ label, name, type = 'text', ...rest }) => (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      <input
        className={`${styles.input} ${errors[name] ? styles.inputError : ''}`}
        type={type}
        value={form[name]}
        onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))}
        {...rest}
      />
      {errors[name] && <span className={styles.error}>{errors[name]}</span>}
    </div>
  );

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Checkout</h1>

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Customer Details</h2>
            <Field label="Full Name" name="name" placeholder="Your name" />
            <Field label="Phone Number" name="phone" type="tel" placeholder="+91 XXXXX XXXXX" />
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Delivery Address</h2>
            <div className={styles.field}>
              <label className={styles.label}>Address</label>
              <textarea
                className={`${styles.input} ${styles.textarea} ${errors.address ? styles.inputError : ''}`}
                value={form.address}
                onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                rows={3}
                placeholder="Door no, street, area, city"
              />
              {errors.address && <span className={styles.error}>{errors.address}</span>}
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Schedule Delivery</h2>
            <Field label="Delivery Date" name="date" type="date" min={today} />
            <Field label="Preferred Time" name="time" type="time" />
          </section>

          <Button type="submit" size="lg" className={styles.submitBtn}>
            Place Order
          </Button>
        </form>

        <aside className={styles.sidebar}>
          <h2 className={styles.sectionTitle}>Order Summary</h2>
          <div className={styles.itemList}>
            {cart.items.map((item) => (
              <div key={item.id} className={styles.orderItem}>
                <span>{item.name} × {item.quantity}</span>
                <span>{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <PricingBreakdown pricing={pricing} numberOfPeople={cart.numberOfPeople} />
        </aside>
      </div>
    </div>
  );
}
