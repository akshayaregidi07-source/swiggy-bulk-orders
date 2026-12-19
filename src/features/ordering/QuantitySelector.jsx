/**
 * QuantitySelector
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * Reusable ± quantity control used on both the Menu page and the Cart page.
 *
 * Props:
 *   quantity  {number}   current quantity
 *   onIncrease {func}   called when + is pressed
 *   onDecrease {func}   called when - is pressed; parent decides whether to
 *                        remove or just decrement
 *   small     {boolean}  renders a compact version (cart rows)
 */
import React from 'react'
import './ordering.css'

export default function QuantitySelector({ quantity, onIncrease, onDecrease, small = false }) {
  return (
    <div className={`qty-selector${small ? ' qty-selector--small' : ''}`}>
      <button
        className="qty-selector__btn"
        onClick={onDecrease}
        aria-label="Decrease quantity"
      >
        −
      </button>

      <span className="qty-selector__count" aria-live="polite" aria-atomic="true">
        {quantity}
      </span>

      <button
        className="qty-selector__btn"
        onClick={onIncrease}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}
