/**
 * PricingBreakdown.jsx
 * Module: Bulk Discounts & Pricing  |  Member: Likitha
 *
 * Renders the full transparent pricing breakdown:
 *   • Original food bill
 *   • Discount percentage & amount
 *   • Final payable amount
 *   • Total savings callout
 *
 * Accepts pricing data from calculateBulkPricing() as a prop,
 * so cart and checkout can both render identical numbers.
 */

import { TrendingDown, IndianRupee, Users, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../../utils/pricing';
import styles from './PricingBreakdown.module.css';

export default function PricingBreakdown({ pricing, numberOfPeople }) {
  const {
    originalAmount,
    discountPercent,
    discountAmount,
    finalAmount,
    savings,
    isEligible,
  } = pricing;

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>
        <IndianRupee size={18} />
        Pricing Breakdown
      </h3>

      <div className={styles.rows}>
        {/* Original bill */}
        <div className={styles.row}>
          <span className={styles.rowLabel}>Food subtotal</span>
          <span className={styles.rowValue}>{formatINR(originalAmount)}</span>
        </div>

        {/* People count */}
        <div className={styles.row}>
          <span className={styles.rowLabel}>
            <Users size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            People
          </span>
          <span className={styles.rowValue}>{numberOfPeople}</span>
        </div>

        {/* Discount line */}
        <div className={`${styles.row} ${isEligible ? styles.discountRow : styles.noDiscountRow}`}>
          <span className={styles.rowLabel}>
            <TrendingDown size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
            {isEligible
              ? `Bulk discount (${discountPercent})`
              : 'Bulk discount'}
          </span>
          <span className={styles.discountValue}>
            {isEligible ? `− ${formatINR(discountAmount)}` : 'Not applicable'}
          </span>
        </div>
      </div>

      <div className={styles.divider} />

      {/* Final payable */}
      <div className={styles.totalRow}>
        <span className={styles.totalLabel}>Total payable</span>
        <span className={styles.totalValue}>{formatINR(finalAmount)}</span>
      </div>

      {/* Savings callout */}
      {isEligible && savings > 0 && (
        <div className={styles.savings}>
          <CheckCircle2 size={16} />
          You save <strong>{formatINR(savings)}</strong> with the {discountPercent} bulk discount!
        </div>
      )}

      {/* Not eligible nudge */}
      {!isEligible && (
        <p className={styles.ineligible}>
          Select at least 10 people to unlock bulk discounts (up to 20% off).
        </p>
      )}
    </div>
  );
}
