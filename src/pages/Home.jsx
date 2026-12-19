/**
 * Home.jsx – Placeholder for Keerthana's module.
 * This stub ensures routing works during Likitha's development.
 */
import { Link } from 'react-router-dom';
import styles from './Home.module.css';

export default function Home() {
  return (
    <div className={styles.hero}>
      <div className={styles.content}>
        <span className={styles.tag}>Swiggy Bulk Orders</span>
        <h1 className={styles.heading}>
          Food for every<br />gathering
        </h1>
        <p className={styles.sub}>
          Order for 10–50 people from one restaurant with exclusive bulk discounts.
          One checkout. Zero hassle.
        </p>
        <Link to="/bulk-orders" className={styles.cta}>
          Explore Bulk Orders →
        </Link>
      </div>
      <div className={styles.graphic}>
        <img
          src="https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&auto=format&fit=crop"
          alt="Assorted food dishes"
        />
      </div>
    </div>
  );
}
