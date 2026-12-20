/**
 * CartContext – Bulk Ordering & Cart Management
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * ─── UPDATED: Per-item people count + restaurant-specific bulk discounts ─────
 *
 * Cart item shape (v2):
 *   {
 *     id:           number | string,
 *     restaurantId: number | string,
 *     name:         string,
 *     price:        number,   // INR per serving
 *     image:        string,
 *     isVeg:        boolean,
 *     quantity:     number,   // = peopleCount (auto-set)
 *     peopleCount:  number,   // 10–50, per item
 *   }
 *
 * Discount shape (from RESTAURANT_DISCOUNTS):
 *   { slab10to19: number, slab20to29: number, slab30to50: number }
 *
 * Exported values / functions:
 *   cartItems              – array of cart items
 *   cartRestaurantId       – id of restaurant in cart (null if empty)
 *   addToCart(item, restaurantId, peopleCount)
 *   removeFromCart(itemId)
 *   updatePeopleCount(itemId, newCount) – updates count + quantity together
 *   clearCart()
 *   getItemDiscount(item)  – returns { pct, amount, finalPrice }
 *   getCartTotals()        – { subtotal, totalDiscount, finalTotal, items[] }
 *   getTotalItems()        – total piece count across all cart items
 *
 *   LocalStorage key: 'swiggy_bulk_cart_v2'
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react'

// ─── Per-restaurant bulk discount configuration ───────────────────────────────
// Each restaurant has independently configurable slabs.
// slab10to19: discount % for 10–19 people
// slab20to29: discount % for 20–29 people
// slab30to50: discount % for 30–50 people
// Add MCP restaurant IDs as keys when they are discovered live.
export const RESTAURANT_DISCOUNTS = {
  // Static demo restaurants
  1: { slab10to19: 12, slab20to29: 25, slab30to50: 50 },   // Paradise Biryani
  2: { slab10to19:  5, slab20to29: 15, slab30to50: 30 },   // Punjabi Dhaba
  3: { slab10to19: 10, slab20to29: 20, slab30to50: 40 },   // Dakshin Express
  // Live MCP restaurants inherit the DEFAULT slab below
}

export const DEFAULT_DISCOUNT_SLAB = { slab10to19: 5, slab20to29: 15, slab30to50: 25 }

export const PEOPLE_MIN = 10
export const PEOPLE_MAX = 50
export const PEOPLE_DEFAULT = 10

/** Given a restaurant id and a people count, return the discount percentage. */
export function getDiscountPct(restaurantId, peopleCount) {
  const slabs = RESTAURANT_DISCOUNTS[restaurantId] || DEFAULT_DISCOUNT_SLAB
  if (peopleCount >= 30) return slabs.slab30to50
  if (peopleCount >= 20) return slabs.slab20to29
  return slabs.slab10to19
}

/** Return the three slab percentages for a restaurant (for display purposes). */
export function getRestaurantSlabs(restaurantId) {
  return RESTAURANT_DISCOUNTS[restaurantId] || DEFAULT_DISCOUNT_SLAB
}

// ─── Monetary helpers (integer-paise arithmetic, no float drift) ──────────────
/** Round to 2 decimal places using paise arithmetic. */
function roundINR(amount) {
  return Math.round(amount * 100) / 100
}

export function calcItemDiscount(price, quantity, restaurantId, peopleCount) {
  const pct = getDiscountPct(restaurantId, peopleCount)
  const subtotal = price * quantity
  const discountAmount = roundINR((subtotal * pct) / 100)
  const finalPrice = roundINR(subtotal - discountAmount)
  return { pct, subtotal, discountAmount, finalPrice }
}

// ─── Storage helpers ──────────────────────────────────────────────────────────
const STORAGE_KEY = 'swiggy_bulk_cart_v2'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : { items: [], restaurantId: null }
  } catch {
    return { items: [], restaurantId: null }
  }
}

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch { /* Storage full — fail silently */ }
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
const initialState = loadFromStorage()

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item, restaurantId } = action.payload
      if (state.restaurantId && state.restaurantId !== restaurantId) {
        return { ...state, _conflict: true }
      }
      const pc = Math.max(PEOPLE_MIN, Math.min(PEOPLE_MAX, item.peopleCount || PEOPLE_DEFAULT))
      const existing = state.items.find((i) => i.id === item.id)
      const updatedItems = existing
        ? state.items.map((i) =>
            i.id === item.id
              ? { ...i, peopleCount: pc, quantity: pc }
              : i
          )
        : [...state.items, { ...item, restaurantId, peopleCount: pc, quantity: pc }]
      return { items: updatedItems, restaurantId, _conflict: false }
    }

    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter((i) => i.id !== action.payload)
      return {
        items: updatedItems,
        restaurantId: updatedItems.length === 0 ? null : state.restaurantId,
        _conflict: false,
      }
    }

    case 'UPDATE_PEOPLE_COUNT': {
      const { itemId, peopleCount } = action.payload
      const pc = Math.max(PEOPLE_MIN, Math.min(PEOPLE_MAX, Number(peopleCount)))
      if (pc < PEOPLE_MIN) {
        const updatedItems = state.items.filter((i) => i.id !== itemId)
        return {
          items: updatedItems,
          restaurantId: updatedItems.length === 0 ? null : state.restaurantId,
          _conflict: false,
        }
      }
      return {
        ...state,
        _conflict: false,
        items: state.items.map((i) =>
          i.id === itemId ? { ...i, peopleCount: pc, quantity: pc } : i
        ),
      }
    }

    case 'CLEAR_CART':
      return { items: [], restaurantId: null, _conflict: false }

    case 'CLEAR_CONFLICT':
      return { ...state, _conflict: false }

    default:
      return state
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  useEffect(() => {
    saveToStorage({ items: state.items, restaurantId: state.restaurantId })
  }, [state.items, state.restaurantId])

  /**
   * Add an item with a specific people count.
   * quantity is automatically set equal to peopleCount.
   */
  function addToCart(item, restaurantId, peopleCount = PEOPLE_DEFAULT) {
    if (state.restaurantId && state.restaurantId !== restaurantId) {
      return { success: false, conflict: true }
    }
    dispatch({
      type: 'ADD_ITEM',
      payload: { item: { ...item, peopleCount }, restaurantId },
    })
    return { success: true, conflict: false }
  }

  function removeFromCart(itemId) {
    dispatch({ type: 'REMOVE_ITEM', payload: itemId })
  }

  /**
   * Update the people count for an item.
   * Also updates quantity to match (1 serving per person).
   */
  function updatePeopleCount(itemId, peopleCount) {
    dispatch({ type: 'UPDATE_PEOPLE_COUNT', payload: { itemId, peopleCount } })
  }

  // Legacy alias kept so existing code using updateQuantity still compiles.
  // Routes it to updatePeopleCount.
  function updateQuantity(itemId, qty) {
    updatePeopleCount(itemId, qty)
  }

  function clearCart() {
    dispatch({ type: 'CLEAR_CART' })
  }

  function clearConflict() {
    dispatch({ type: 'CLEAR_CONFLICT' })
  }

  /** Per-item discount breakdown. */
  function getItemDiscount(item) {
    return calcItemDiscount(
      item.price,
      item.quantity,
      item.restaurantId || state.restaurantId,
      item.peopleCount || item.quantity || PEOPLE_DEFAULT
    )
  }

  /**
   * Full cart totals with per-item breakdowns.
   * Returns:
   *   subtotal        – sum of (price × quantity) before discounts
   *   totalDiscount   – total discount amount
   *   finalTotal      – subtotal − totalDiscount
   *   items           – array of { ...item, pct, discountAmount, finalPrice }
   */
  function getCartTotals() {
    let subtotal = 0
    let totalDiscount = 0
    const items = state.items.map((item) => {
      const restId = item.restaurantId || state.restaurantId
      const pc = item.peopleCount || item.quantity || PEOPLE_DEFAULT
      const { pct, subtotal: itemSubtotal, discountAmount, finalPrice } =
        calcItemDiscount(item.price, item.quantity, restId, pc)
      subtotal += itemSubtotal
      totalDiscount += discountAmount
      return { ...item, pct, itemSubtotal, discountAmount, finalPrice }
    })
    return {
      subtotal: roundINR(subtotal),
      totalDiscount: roundINR(totalDiscount),
      finalTotal: roundINR(subtotal - totalDiscount),
      items,
    }
  }

  /** Raw subtotal (no discounts) — kept for backward compat. */
  function getCartSubtotal() {
    return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  function getTotalItems() {
    return state.items.reduce((sum, item) => sum + item.quantity, 0)
  }

  const value = {
    cartItems: state.items,
    cartRestaurantId: state.restaurantId,
    hasConflict: state._conflict || false,
    addToCart,
    removeFromCart,
    updatePeopleCount,
    updateQuantity,   // legacy alias
    clearCart,
    clearConflict,
    getItemDiscount,
    getCartTotals,
    getCartSubtotal,  // legacy
    getTotalItems,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
