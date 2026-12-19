/**
 * BulkOrders.jsx – Restaurant listing page (Keerthana's module stub).
 * Shows restaurant cards that link to RestaurantDetails.
 */
import { Link } from 'react-router-dom';
import { Star, Clock, Users } from 'lucide-react';
import { restaurants } from '../data/restaurants';
import DiscountBadge from '../features/discounts/DiscountBadge';
import styles from './BulkOrders.module.css';

export default function BulkOrders() {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Bulk Order Restaurants</h1>
        <p className={styles.subtitle}>
          All restaurants below accept bulk orders for 10–50 people with special discounts.
        </p>
      </div>

      <div className={styles.grid}>
        {restaurants.map((r) => (
          <Link key={r.id} to={`/restaurant/${r.id}`} className={styles.card}>
            <div className={styles.imgWrap}>
              <img src={r.image} alt={r.name} className={styles.img} />
              {r.bulkDiscount && <DiscountBadge label="Up to 20%" size="sm" />}
            </div>
            <div className={styles.info}>
              <h2 className={styles.name}>{r.name}</h2>
              <p className={styles.cuisine}>{r.cuisine}</p>
              <div className={styles.meta}>
                <span className={styles.rating}>
                  <Star size={13} fill="#FC8019" stroke="none" /> {r.rating}
                </span>
                <span className={styles.dot}>·</span>
                <span className={styles.time}><Clock size={13} /> {r.deliveryTime}</span>
                <span className={styles.dot}>·</span>
                <span className={styles.people}><Users size={13} /> {r.minPeople}–{r.maxPeople} ppl</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
