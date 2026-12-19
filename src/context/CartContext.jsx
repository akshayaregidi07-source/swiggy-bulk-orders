/**
 * CartContext – Bulk Ordering & Cart Management
 * Developer: Akshaya (feature/bulk-ordering)
 * Integration: Likitha's numberOfPeople added to shared state (feature/bulk-discounts)
 *
 * ═══ TEAM INTEGRATION NOTES ════════════════════════════════════════════════
 *
 *  How to consume in any component:
 *    import { useCart } from '../context/CartContext'
 *    const { cartItems, addToCart, removeFromCart, ... } = useCart()
 *
 *  CartProvider wraps the entire app in App.jsx – no extra setup needed.
 *
 *  Cart item shape:
 *    {
 *      id:           number,   // food item id
 *      restaurantId: number,
 *      name:         string,
 *      price:        number,   // INR per unit
 *      image:        string,
 *      isVeg:        boolean,
 *      quantity:     number,
 *    }
 *
 *  Exported values / functions:
 *    cartItems            – array of cart items
 *    cartRestaurantId     – id of the restaurant currently in the cart (null if empty)
 *    numberOfPeople       – guest count (10–50), owned here for discount integration
 *    setNumberOfPeople(n) – update guest count (clamped 10–50)
 *    addToCart(item, restaurantId, quantity?)
 *    removeFromCart(itemId)
 *    updateQuantity(itemId, newQty) – removes item if newQty < 1
 *    clearCart()
 *    getCartSubtotal()    – returns raw INR subtotal (Likitha applies discounts on top)
 *    getTotalItems()      – total piece count across all cart items
 *
 *  LocalStorage key: 'swiggy_bulk_cart'
 * ════════════════════════════════════════════════════════════════════════════
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react'

export const GUEST_MIN = 10
export const GUEST_MAX = 50

// ═══ Storage helpers ════════════════════════════════════════════════════════
const STORAGE_KEY = 'swiggy_bulk_cart'

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { items: [], restaurantId: null, numberOfPeople: GUEST_MIN }
    const parsed = JSON.parse(raw)
    // Back-compat: older saves may not have numberOfPeople
    return {
      items:         parsed.items         ?? [],
      restaurantId:  parsed.restaurantId  ?? null,
      numberOfPeople: parsed.numberOfPeople ?? GUEST_MIN,
    }
  } catch {
    return { items: [], restaurantId: null, numberOfPeople: GUEST_MIN }
  }
}

function saveToStorage(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      items:          state.items,
      restaurantId:   state.restaurantId,
      numberOfPeople: state.numberOfPeople,
    }))
  } catch {
    // Storage full or unavailable – fail silently
  }
}

// ═══ Reducer ═════════════════════════════════════════════════════════════════
const initialState = loadFromStorage()

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item, restaurantId } = action.payload
      // Block mixing restaurants
      if (state.restaurantId && state.restaurantId !== restaurantId) {
        return { ...state, _conflict: true }
      }
      const existing = state.items.find((i) => i.id === item.id)
      const updatedItems = existing
        ? state.items.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
          )
        : [...state.items, { ...item, restaurantId }]
      return {
        ...state,
        items: updatedItems,
        restaurantId: restaurantId,
        _conflict: false,
      }
    }

    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter((i) => i.id !== action.payload)
      return {
        ...state,
        items: updatedItems,
        restaurantId: updatedItems.length === 0 ? null : state.restaurantId,
        _conflict: false,
      }
    }

    case 'UPDATE_QUANTITY': {
      const { itemId, quantity } = action.payload
      if (quantity < 1) {
        const updatedItems = state.items.filter((i) => i.id !== itemId)
        return {
          ...state,
          items: updatedItems,
          restaurantId: updatedItems.length === 0 ? null : state.restaurantId,
          _conflict: false,
        }
      }
      return {
        ...state,
        _conflict: false,
        items: state.items.map((i) =>
          i.id === itemId ? { ...i, quantity } : i
        ),
      }
    }

    // Likitha's discount module: increment / decrement used in RestaurantDetails / Cart
    case 'INCREMENT':
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload ? { ...i, quantity: i.quantity + 1 } : i
        ),
      }

    case 'DECREMENT': {
      const item = state.items.find((i) => i.id === action.payload)
      if (!item) return state
      if (item.quantity <= 1) {
        const updatedItems = state.items.filter((i) => i.id !== action.payload)
        return {
          ...state,
          items: updatedItems,
          restaurantId: updatedItems.length === 0 ? null : state.restaurantId,
        }
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload ? { ...i, quantity: i.quantity - 1 } : i
        ),
      }
    }

    // Guest count – used by Likitha's PeopleSelector and discount calculations
    case 'SET_PEOPLE': {
      const clamped = Math.max(GUEST_MIN, Math.min(GUEST_MAX, Number(action.payload)))
      return { ...state, numberOfPeople: clamped }
    }

    case 'CLEAR_CART':
      return { items: [], restaurantId: null, numberOfPeople: state.numberOfPeople, _conflict: false }

    case 'CLEAR_CONFLICT':
      return { ...state, _conflict: false }

    default:
      return state
  }
}

// ═══ Context ══════════════════════════════════════════════════════════════════
const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  // Persist to localStorage on every change
  useEffect(() => {
    saveToStorage(state)
  }, [state.items, state.restaurantId, state.numberOfPeople])

  // ── Public API ──────────────────────────────────────────────────────────────

  /**
   * Add an item to the cart.
   * @param {{ id, name, price, image, isVeg }} item
   * @param {number} restaurantId
   * @param {number} [quantity=1]
   * @returns {{ success: boolean, conflict: boolean }}
   */
  function addToCart(item, restaurantId, quantity = 1) {
    if (state.restaurantId && state.restaurantId !== restaurantId) {
      return { success: false, conflict: true }
    }
    dispatch({
      type: 'ADD_ITEM',
      payload: { item: { ...item, quantity }, restaurantId },
    })
    return { success: true, conflict: false }
  }

  function removeFromCart(itemId) {
    dispatch({ type: 'REMOVE_ITEM', payload: itemId })
  }

  /**
   * Update quantity. Automatically removes the item if quantity < 1.
   */
  function updateQuantity(itemId, quantity) {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId, quantity } })
  }

  function clearCart() {
    dispatch({ type: 'CLEAR_CART' })
  }

  function clearConflict() {
    dispatch({ type: 'CLEAR_CONFLICT' })
  }

  /**
   * Raw food subtotal in INR – no discounts applied.
   * Likitha's module reads this value and applies bulk discount slabs.
   */
  function getCartSubtotal() {
    return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  /**
   * Total number of individual pieces across all cart items.
   */
  function getTotalItems() {
    return state.items.reduce((sum, item) => sum + item.quantity, 0)
  }

  /**
   * Update the guest count (clamped to 10–50).
   * Likitha's PeopleSelector calls this via dispatch({ type: 'SET_PEOPLE', payload: n })
   * or directly via setNumberOfPeople(n).
   */
  function setNumberOfPeople(n) {
    dispatch({ type: 'SET_PEOPLE', payload: n })
  }

  const value = {
    // Akshaya's API
    cartItems:        state.items,
    cartRestaurantId: state.restaurantId,
    hasConflict:      state._conflict || false,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    clearConflict,
    getCartSubtotal,
    getTotalItems,

    // Likitha's additions – guest count + discount integration
    numberOfPeople:    state.numberOfPeople,
    setNumberOfPeople,
    dispatch,          // expose raw dispatch for PeopleSelector / RestaurantDetails

    // Convenience aliases used by Likitha's components
    cart: {
      items:          state.items,
      restaurantId:   state.restaurantId,
      restaurantName: state.items.length > 0 ? (state.items[0]?.restaurantName ?? '') : '',
      numberOfPeople: state.numberOfPeople,
    },
    get subtotal() {
      return state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    },
    get totalItems() {
      return state.items.reduce((sum, item) => sum + item.quantity, 0)
    },
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used inside <CartProvider>')
  }
  return ctx
}
