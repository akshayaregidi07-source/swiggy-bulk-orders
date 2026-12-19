import { Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import BulkOrders from './pages/BulkOrders';
import RestaurantDetails from './pages/RestaurantDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';

export default function App() {
  return (
    <CartProvider>
      <Navbar />
      <main>
        <Routes>
          <Route path="/"                  element={<Home />} />
          <Route path="/bulk-orders"       element={<BulkOrders />} />
          <Route path="/restaurant/:id"    element={<RestaurantDetails />} />
          <Route path="/cart"              element={<Cart />} />
          <Route path="/checkout"          element={<Checkout />} />
          <Route path="/order-success"     element={<OrderSuccess />} />
        </Routes>
      </main>
      <Footer />
    </CartProvider>
  );
}
