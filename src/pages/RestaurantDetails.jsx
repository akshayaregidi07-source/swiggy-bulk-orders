/**
 * RestaurantDetails.jsx
 * Shows the restaurant menu + PeopleSelector + live PricingBreakdown.
 * This is where Likitha's discount module integrates with Akshaya's ordering.
 */
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Clock, Plus, Minus, ShoppingCart, Leaf } from 'lucide-react';
import { restaurants } from '../data/restaurants';
import { useCart } from '../context/CartContext';
import { calculateBulkPricing } from '../utils/pricing';
import PeopleSelector from '../features/discounts/PeopleSelector';
import PricingBreakdown from '../features/discounts/PricingBreakdown';
import Button from '../components/Button';
import styles from './RestaurantDetails.module.css';

export default function RestaurantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const restaurant = restaurants.find((r) => r.id === parseInt(id, 10));
  const { cart, dispatch, subtotal } = useCart();

  if (!restaurant) {
    return <div className={styles.notFound}>Restaurant not found.</div>;
  }

  // Set restaurant in cart context when user interacts
  const ensureRestaurant = () => {
    dispatch({ type: 'SET_RESTAURANT', payload: { id: restaurant.id, name: restaurant.name } });
  };

  const getItemQty = (itemId) => {
    const item = cart.items.find((i) => i.id === itemId);
    return item ? item.quantity : 0;
  };

  const handleAdd = (item) => {
    ensureRestaurant();
    dispatch({ type: 'ADD_ITEM', payload: { id: item.id, name: item.name, price: item.price, image: item.image, isVeg: item.isVeg } });
  };
  const handleIncrement = (itemId) => dispatch({ type: 'INCREMENT', payload: itemId });
  const handleDecrement = (itemId) => dispatch({ type: 'DECREMENT', payload: itemId });

  const pricing = calculateBulkPricing(subtotal, cart.numberOfPeople);

  return (
    <div className={styles.page}>
      {/* Restaurant hero */}
      <div className={styles.hero}>
        <img src={restaurant.image} alt={restaurant.name} className={styles.heroImg} />
        <div className={styles.heroInfo}>
          <h1 className={styles.name}>{restaurant.name}</h1>
          <p className={styles.cuisine}>{restaurant.cuisine}</p>
          <div className={styles.meta}>
            <span className={styles.rating}><Star size={14} fill="#FC8019" stroke="none" /> {restaurant.rating}</span>
            <span>·</span>
            <span><Clock size={14} /> {restaurant.deliveryTime}</span>
            <span>·</span>
            <span>Bulk orders: {restaurant.minPeople}–{restaurant.maxPeople} people</span>
          </div>
        </div>
      </div>

      <div className={styles.layout}>
        {/* Menu */}
        <section className={styles.menu}>
          <h2 className={styles.sectionTitle}>Menu</h2>
          {restaurant.menu.map((item) => {
            const qty = getItemQty(item.id);
            return (
              <div key={item.id} className={styles.menuItem}>
                <img src={item.image} alt={item.name} className={styles.itemImg} />
                <div className={styles.itemInfo}>
                  <div className={styles.itemHeader}>
                    <span className={item.isVeg ? styles.vegDot : styles.nonVegDot}>
                      <Leaf size={10} />
                    </span>
                    <h3 className={styles.itemName}>{item.name}</h3>
                  </div>
                  <p className={styles.itemDesc}>{item.description}</p>
                  <p className={styles.itemPrice}>₹{item.price}</p>
                </div>
                <div className={styles.qtyControl}>
                  {qty === 0 ? (
                    <button className={styles.addBtn} onClick={() => handleAdd(item)}>
                      <Plus size={16} /> Add
                    </button>
                  ) : (
                    <div className={styles.stepper}>
                      <button onClick={() => handleDecrement(item.id)} className={styles.stepBtn}><Minus size={14} /></button>
                      <span className={styles.qty}>{qty}</span>
                      <button onClick={() => handleIncrement(item.id)} className={styles.stepBtn}><Plus size={14} /></button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* Sidebar: people selector + pricing */}
        <aside className={styles.sidebar}>
          <PeopleSelector />

          {subtotal > 0 && (
            <>
              <PricingBreakdown pricing={pricing} numberOfPeople={cart.numberOfPeople} />
              <Button
                size="lg"
                className={styles.cartBtn}
                onClick={() => navigate('/cart')}
              >
                <ShoppingCart size={18} />
                Review Cart
              </Button>
            </>
          )}

          {subtotal === 0 && (
            <div className={styles.emptyHint}>
              Add items from the menu to see your pricing breakdown.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
