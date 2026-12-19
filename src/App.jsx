/**
 * App.jsx – Root component with routing
 * SHARED FILE — coordinate changes with the team before modifying.
 *
 * Route ownership:
 *   /                        → Akshaya  (Swiggy home screen — stub for Keerthana)
 *   /bulk-orders             → Akshaya  (Bulk ordering entry — guest count + restaurants)
 *   /menu/:restaurantId      → Akshaya  (Menu page)
 *   /cart                    → Akshaya  (Cart page)
 *   /checkout                → Yasasvi  (stub)
 *   /order-success           → Yasasvi  (stub)
 *
 * Both CartProvider and GuestCountProvider wrap the full app.
 */
import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { GuestCountProvider } from './context/GuestCountContext'
import Navbar from './components/Navbar'

import Home         from './pages/Home'
import BulkOrders   from './pages/BulkOrders'
import MenuPage     from './pages/MenuPage'
import CartPage     from './pages/CartPage'
import Checkout     from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'

export default function App() {
  return (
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
  )
}
