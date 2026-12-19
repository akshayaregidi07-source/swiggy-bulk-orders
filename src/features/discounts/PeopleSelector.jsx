/**
 * PeopleSelector.jsx
 * Module: Bulk Discounts & Pricing  |  Member: Likitha
 *
 * Lets the customer choose the number of people (10–50).
 * Triggers automatic discount recalculation.
 *
 * Integration note: reads/writes numberOfPeople from CartContext,
 * which also syncs to GuestCountContext in App.jsx so Akshaya's
 * components (BulkOrdersLanding, MenuPage) always see the same value.
 */

import { Users, ChevronDown, ChevronUp } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import { getDiscountSlab, getNextDiscountSlab, DISCOUNT_SLABS, MIN_PEOPLE, MAX_PEOPLE } from '../../utils/pricing'
import styles from './PeopleSelector.module.css'

export default function PeopleSelector() {
  const { numberOfPeople, dispatch } = useCart()
  const count = numberOfPeople ?? MIN_PEOPLE

  const handleChange = (e) => {
    const val = parseInt(e.target.value, 10)
    if (!isNaN(val)) dispatch({ type: 'SET_PEOPLE', payload: val })
  }

  const increment = () => {
    if (count < MAX_PEOPLE) dispatch({ type: 'SET_PEOPLE', payload: count + 1 })
  }
  const decrement = () => {
    if (count > MIN_PEOPLE) dispatch({ type: 'SET_PEOPLE', payload: count - 1 })
  }

  const currentSlab = getDiscountSlab(count)
  const nextInfo    = getNextDiscountSlab(count)

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <Users size={20} className={styles.icon} />
        <span className={styles.label}>Number of people</span>
      </div>

      {/* Stepper */}
      <div className={styles.stepper}>
        <button
          className={styles.stepBtn}
          onClick={decrement}
          disabled={count <= MIN_PEOPLE}
          aria-label="Decrease people count"
        >
          <ChevronDown size={18} />
        </button>

        <input
          type="number"
          className={styles.input}
          value={count}
          min={MIN_PEOPLE}
          max={MAX_PEOPLE}
          onChange={handleChange}
          aria-label="Number of people"
        />

        <button
          className={styles.stepBtn}
          onClick={increment}
          disabled={count >= MAX_PEOPLE}
          aria-label="Increase people count"
        >
          <ChevronUp size={18} />
        </button>
      </div>

      {/* Discount slabs reference */}
      <div className={styles.slabs}>
        {DISCOUNT_SLABS.map((slab) => {
          const active = currentSlab?.min === slab.min
          return (
            <span key={slab.min} className={`${styles.slab} ${active ? styles.activeSlab : ''}`}>
              {slab.min}–{slab.max} ppl → {slab.label} off
            </span>
          )
        })}
      </div>

      {/* Nudge to unlock next tier */}
      {nextInfo && (
        <p className={styles.nudge}>
          Add {nextInfo.peopleNeeded} more {nextInfo.peopleNeeded === 1 ? 'person' : 'people'} to unlock{' '}
          <strong>{nextInfo.slab.label} off</strong>!
        </p>
      )}
    </div>
  )
}
