/**
 * App.jsx – Root component with routing
 * SHARED FILE — coordinate changes with the team before modifying.
 *
 * Route ownership:
 *   /                        → Akshaya  (Swiggy home screen)
 *   /bulk-orders             → Akshaya  (Bulk ordering entry — restaurants)
 *   /menu/:restaurantId      → Akshaya  (Menu page)
 *   /cart                    → Akshaya  (Cart page)
 *   /checkout                → Phase 5  (Payment + order summary)
 *   /order-success           → Phase 5  (Confirmation)
 *
 * CartProvider wraps the full app.
 * GuestCountProvider kept for backward compat but guest count is now per-item.
 */
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { GuestCountProvider } from './context/GuestCountContext'
import { LocationProvider } from './context/LocationContext'
import Navbar from './components/Navbar'

import Home         from './pages/Home'
import BulkOrders   from './pages/BulkOrders'
import MenuPage     from './pages/MenuPage'
import CartPage     from './pages/CartPage'
import Checkout     from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'

export default function App() {
  return (
    <LocationProvider>
      <GuestCountProvider>
        <CartProvider>
          <Navbar />
          <Routes>
            <Route path="/"                   element={<Home />} />
            <Route path="/bulk-orders"        element={<BulkOrders />} />
            <Route path="/menu/:restaurantId" element={<MenuPage />} />
            <Route path="/cart"               element={<CartPage />} />
            <Route path="/checkout"           element={<Checkout />} />
            <Route path="/order-success"      element={<OrderSuccess />} />
          </Routes>
        </CartProvider>
      </GuestCountProvider>
    </LocationProvider>
  )
}
