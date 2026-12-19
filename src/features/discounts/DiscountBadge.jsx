/**
 * DiscountBadge.jsx
 * Module: Bulk Discounts & Pricing  |  Member: Likitha
 *
 * Small inline badge showing the active discount tier.
 * Used on restaurant cards, menu headers, etc.
 */

import { Tag } from 'lucide-react';
import styles from './DiscountBadge.module.css';

export default function DiscountBadge({ label, size = 'md' }) {
  if (!label) return null;
  return (
    <span className={`${styles.badge} ${styles[size]}`}>
      <Tag size={size === 'sm' ? 11 : 13} />
      {label} OFF
    </span>
  );
}
