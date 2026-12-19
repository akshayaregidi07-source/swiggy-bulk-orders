/**
 * Cart.jsx
 * Cart review page — integrates Akshaya's cart management with
 * Likitha's PeopleSelector and PricingBreakdown.
 */
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { calculateBulkPricing } from '../utils/pricing';
import PeopleSelector from '../features/discounts/PeopleSelector';
import PricingBreakdown from '../features/discounts/PricingBreakdown';
import Button from '../components/Button';
import styles from './Cart.module.css';

export default function Cart() {
  const { cart, dispatch, subtotal } = useCart();
  const navigate = useNavigate();
  const pricing = calculateBulkPricing(subtotal, cart.numberOfPeople);

  if (cart.items.length === 0) {
    return (
      <div className={styles.empty}>
        <ShoppingBag size={56} className={styles.emptyIcon} />
        <h2>Your cart is empty</h2>
        <p>Add items from a restaurant to get started.</p>
        <Button onClick={() => navigate('/bulk-orders')}>Browse Restaurants</Button>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Your Cart</h1>
      {cart.restaurantName && (
        <p className={styles.restaurant}>From: <strong>{cart.restaurantName}</strong></p>
      )}

      <div className={styles.layout}>
        {/* Items */}
        <section className={styles.items}>
          {cart.items.map((item) => (
            <div key={item.id} className={styles.row}>
              <img src={item.image} alt={item.name} className={styles.img} />
              <div className={styles.info}>
                <p className={styles.name}>{item.name}</p>
                <p className={styles.unitPrice}>₹{item.price} per unit</p>
              </div>
              <div className={styles.stepper}>
                <button onClick={() => dispatch({ type: 'DECREMENT', payload: item.id })} className={styles.stepBtn}><Minus size={14} /></button>
                <span className={styles.qty}>{item.quantity}</span>
                <button onClick={() => dispatch({ type: 'INCREMENT', payload: item.id })} className={styles.stepBtn}><Plus size={14} /></button>
              </div>
              <p className={styles.total}>₹{item.price * item.quantity}</p>
              <button
                className={styles.removeBtn}
                onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: item.id })}
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </section>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <PeopleSelector />
          <PricingBreakdown pricing={pricing} numberOfPeople={cart.numberOfPeople} />
          <Button size="lg" className={styles.checkoutBtn} onClick={() => navigate('/checkout')}>
            Proceed to Checkout
          </Button>
        </aside>
      </div>
    </div>
  );
}
