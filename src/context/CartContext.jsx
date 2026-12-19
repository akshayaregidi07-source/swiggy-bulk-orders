/**
 * CartContext – Bulk Ordering & Cart Management
 * Developer: Akshaya (feature/bulk-ordering)
 *
 * ─── TEAM INTEGRATION NOTES ─────────────────────────────────────────────────
 *
 *  How to consume in any component:
 *    import { useCart } from '../context/CartContext'
 *    const { cartItems, addToCart, removeFromCart, ... } = useCart()
 *
 *  CartProvider wraps the entire app in App.jsx — no extra setup needed.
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
 *    cartItems          – array of cart items
 *    cartRestaurantId   – id of the restaurant currently in the cart (null if empty)
 *    addToCart(item, restaurantId)  – adds or merges an item
 *    removeFromCart(itemId)
 *    updateQuantity(itemId, newQty) – removes item if newQty < 1
 *    clearCart()
 *    getCartSubtotal()  – returns raw INR subtotal (Likitha applies discounts on top)
 *    getTotalItems()    – total piece count across all cart items
 *
 *  LocalStorage key: 'swiggy_bulk_cart'
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React, { createContext, useContext, useReducer, useEffect } from 'react'

// ─── Storage helpers ──────────────────────────────────────────────────────────
const STORAGE_KEY = 'swiggy_bulk_cart'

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
  } catch {
    // Storage full or unavailable — fail silently
  }
}

// ─── Reducer ──────────────────────────────────────────────────────────────────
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
        items: updatedItems,
        restaurantId: restaurantId,
        _conflict: false,
      }
    }

    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter((i) => i.id !== action.payload)
      return {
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

  // Persist to localStorage on every change
  useEffect(() => {
    saveToStorage({ items: state.items, restaurantId: state.restaurantId })
  }, [state.items, state.restaurantId])

  // ── Public API ─────────────────────────────────────────────────────────────

  /**
   * Add an item to the cart.
   * @param {{ id, name, price, image, isVeg }} item
   * @param {number} restaurantId
   * @param {number} [quantity=1]
   * @returns {{ success: boolean, conflict: boolean }}
   */
  function addToCart(item, restaurantId, quantity = 1) {
    // Pre-check for conflict before dispatching to give instant feedback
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
   * Raw food subtotal in INR — no discounts applied.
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

  const value = {
    cartItems: state.items,
    cartRestaurantId: state.restaurantId,
    hasConflict: state._conflict || false,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    clearConflict,
    getCartSubtotal,
    getTotalItems,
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
