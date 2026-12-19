/**
 * App.jsx – Root component with routing
 * SHARED FILE – coordinate changes with the team before modifying.
 *
 * Route ownership:
 *   /                        → Akshaya  (Swiggy home screen)
 *   /bulk-orders             → Akshaya  (Bulk ordering entry – guest count + restaurants)
 *   /menu/:restaurantId      → Akshaya  (Menu page – static + live MCP restaurants)
 *   /restaurant/:id          → alias to /menu/:id for Likitha's RestaurantDetails links
 *   /cart                    → Akshaya  (Cart page with Likitha's discount integration)
 *   /checkout                → Yasasvi stub with Likitha's pricing
 *   /order-success           → Yasasvi stub with Likitha's pricing
 *
 * Both CartProvider and GuestCountProvider wrap the full app.
 * CartContext holds numberOfPeople; GuestCountSyncer keeps GuestCountContext in sync
 * so Akshaya's components that read useGuestCount() always see the same value.
 */
import React, { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import { CartProvider, useCart } from './context/CartContext'
import { GuestCountProvider, useGuestCount } from './context/GuestCountContext'
import Navbar      from './components/Navbar'
import Home        from './pages/Home'
import BulkOrders  from './pages/BulkOrders'
import MenuPage    from './pages/MenuPage'
import CartPage    from './pages/CartPage'
import Checkout    from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'

/**
 * GuestCountSyncer
 * Keeps GuestCountContext in sync with CartContext.numberOfPeople.
 * Akshaya's components read useGuestCount(); Likitha's components write
 * via CartContext dispatch({ type: 'SET_PEOPLE' }). This bridge component
 * makes both views consistent without changing either module's internal API.
 */
function GuestCountSyncer() {
  const { numberOfPeople } = useCart()
  const { setGuestCount }  = useGuestCount()
  useEffect(() => {
    setGuestCount(numberOfPeople)
  }, [numberOfPeople, setGuestCount])
  return null
}

export default function App() {
  return (
    <GuestCountProvider>
      <CartProvider>
        <GuestCountSyncer />
        <Navbar />
        <Routes>
          <Route path="/"                   element={<Home />} />
          <Route path="/bulk-orders"        element={<BulkOrders />} />
          <Route path="/menu/:restaurantId" element={<MenuPage />} />
          {/* /restaurant/:id alias – supports links from Likitha's RestaurantDetails */}
          <Route path="/restaurant/:id"     element={<MenuPage />} />
          <Route path="/cart"               element={<CartPage />} />
          <Route path="/checkout"           element={<Checkout />} />
          <Route path="/order-success"      element={<OrderSuccess />} />
        </Routes>
      </CartProvider>
    </GuestCountProvider>
  )
}
