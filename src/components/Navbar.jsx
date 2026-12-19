import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, UtensilsCrossed } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { totalItems } = useCart();
  const navigate = useNavigate();

  return (
    <nav className={styles.navbar}>
      <div className={styles.inner}>
        {/* Brand */}
        <Link to="/" className={styles.brand}>
          <UtensilsCrossed size={24} />
          <span>Swiggy <strong>Bulk Orders</strong></span>
        </Link>

        {/* Nav links */}
        <ul className={styles.links}>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/bulk-orders">Bulk Orders</Link></li>
        </ul>

        {/* Cart icon */}
        <button
          className={styles.cartBtn}
          onClick={() => navigate('/cart')}
          aria-label={`Cart – ${totalItems} items`}
        >
          <ShoppingCart size={22} />
          {totalItems > 0 && (
            <span className={styles.badge}>{totalItems}</span>
          )}
          <span className={styles.cartLabel}>Cart</span>
        </button>
      </div>
    </nav>
  );
}
