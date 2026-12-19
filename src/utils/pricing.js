/**
 * pricing.js – Bulk Discount Calculation Utility
 * Module: Bulk Discounts & Pricing  |  Member: Likitha
 *
 * All discount calculations flow through this file so that
 * cart, pricing summary and checkout always produce identical numbers.
 *
 * The DISCOUNT_SLABS here mirror discountSlabs in src/data/restaurants.js.
 * Keep them in sync if the slabs ever change.
 */

export const MIN_PEOPLE = 10
export const MAX_PEOPLE = 50

/**
 * Configurable discount slabs.
 * Each entry: { min, max, rate, label }
 *   min   – minimum number of people (inclusive)
 *   max   – maximum number of people (inclusive)
 *   rate  – discount as a decimal fraction (0.05 = 5%)
 *   label – display string e.g. "5%"
 *
 * Mirrors discountSlabs in src/data/restaurants.js.
 */
export const DISCOUNT_SLABS = [
  { min: 10, max: 19, rate: 0.05, label: '5%'  },
  { min: 20, max: 29, rate: 0.10, label: '10%' },
  { min: 30, max: 39, rate: 0.15, label: '15%' },
  { min: 40, max: 50, rate: 0.20, label: '20%' },
]

/**
 * Returns the matching discount slab for a given headcount,
 * or null if no slab matches (fewer than 10 or more than 50 people).
 *
 * @param {number} numberOfPeople
 * @returns {{ min, max, rate, label } | null}
 */
export function getDiscountSlab(numberOfPeople) {
  if (!Number.isInteger(numberOfPeople) || numberOfPeople < MIN_PEOPLE || numberOfPeople > MAX_PEOPLE) {
    return null
  }
  return DISCOUNT_SLABS.find(
    (slab) => numberOfPeople >= slab.min && numberOfPeople <= slab.max
  ) ?? null
}

/**
 * Calculates the complete pricing breakdown for a bulk order.
 *
 * Discount is applied exactly once to the raw food subtotal.
 *
 * @param {number} subtotal       – original food bill in ₹ (sum of all items × quantities)
 * @param {number} numberOfPeople – number of people to serve
 * @returns {{
 *   originalAmount:   number,   // same as subtotal
 *   discountRate:     number,   // e.g. 0.15 for 15%
 *   discountPercent:  string,   // e.g. "15%"
 *   discountAmount:   number,   // ₹ saved
 *   finalAmount:      number,   // amount customer pays
 *   savings:          number,   // same as discountAmount (alias for readability)
 *   slab:             object | null,
 *   isEligible:       boolean,
 * }}
 */
export function calculateBulkPricing(subtotal, numberOfPeople) {
  const slab = getDiscountSlab(numberOfPeople)

  if (!slab || subtotal <= 0) {
    return {
      originalAmount:  subtotal,
      discountRate:    0,
      discountPercent: '0%',
      discountAmount:  0,
      finalAmount:     subtotal,
      savings:         0,
      slab:            null,
      isEligible:      false,
    }
  }

  // Round discount amount to nearest rupee to avoid floating-point display issues.
  const discountAmount = Math.round(subtotal * slab.rate)
  const finalAmount    = subtotal - discountAmount

  return {
    originalAmount:  subtotal,
    discountRate:    slab.rate,
    discountPercent: slab.label,
    discountAmount,
    finalAmount,
    savings:         discountAmount,
    slab,
    isEligible:      true,
  }
}

/**
 * Formats a number as Indian Rupees (e.g. 1500 → "₹1,500").
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatINR(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN')
}

/**
 * Returns the next discount slab after the current one, so the UI can
 * show "Order for X more people to unlock Y% off".
 *
 * @param {number} numberOfPeople
 * @returns {{ slab: object, peopleNeeded: number } | null}
 */
export function getNextDiscountSlab(numberOfPeople) {
  const nextSlab = DISCOUNT_SLABS.find((s) => s.min > numberOfPeople)
  if (!nextSlab) return null
  return {
    slab:         nextSlab,
    peopleNeeded: nextSlab.min - numberOfPeople,
  }
}
