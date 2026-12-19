/**
 * CartContext.jsx – Shared cart state for the entire application.
 * Persists to LocalStorage so a page refresh doesn't wipe the cart.
 */

import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext(null);

const STORAGE_KEY = 'swiggy_bulk_cart';

const initialState = {
  restaurantId:  null,
  restaurantName: '',
  items:         [],   // [{ id, name, price, quantity, image, isVeg }]
  numberOfPeople: 10,
};

function cartReducer(state, action) {
  switch (action.type) {

    case 'SET_RESTAURANT': {
      // Starting fresh for a new restaurant clears old items.
      if (state.restaurantId && state.restaurantId !== action.payload.id && state.items.length > 0) {
        return {
          ...initialState,
          restaurantId:   action.payload.id,
          restaurantName: action.payload.name,
          numberOfPeople: state.numberOfPeople,
        };
      }
      return { ...state, restaurantId: action.payload.id, restaurantName: action.payload.name };
    }

    case 'ADD_ITEM': {
      const existing = state.items.find((i) => i.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((i) =>
            i.id === action.payload.id ? { ...i, quantity: i.quantity + 1 } : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...action.payload, quantity: 1 }] };
    }

    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.id !== action.payload) };

    case 'INCREMENT':
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload ? { ...i, quantity: i.quantity + 1 } : i
        ),
      };

    case 'DECREMENT': {
      const item = state.items.find((i) => i.id === action.payload);
      if (!item) return state;
      if (item.quantity <= 1) {
        return { ...state, items: state.items.filter((i) => i.id !== action.payload) };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload ? { ...i, quantity: i.quantity - 1 } : i
        ),
      };
    }

    case 'SET_PEOPLE':
      return { ...state, numberOfPeople: action.payload };

    case 'CLEAR_CART':
      return { ...initialState };

    default:
      return state;
  }
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : initialState;
  } catch {
    return initialState;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, loadFromStorage);

  // Sync to LocalStorage whenever cart changes.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  // Convenience: total item count badge
  const totalItems = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  // Convenience: raw subtotal (before discount)
  const subtotal = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, dispatch, totalItems, subtotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
}
