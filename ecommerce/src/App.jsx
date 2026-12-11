import { Routes, Route } from 'react-router';
import { useState, useEffect, useCallback } from 'react';
import HomePage from './pages/home/HomePage';
import CheckoutPage from './pages/checkout/CheckoutPage';
import './App.css';
import { OrdersPage } from './pages/orders/OrdersPage';
import TrackingPage from './pages/TrackingPage';
import AuthPage from './pages/auth/AuthPage';
import ProtectedRoute from './components/ProtectedRoute';
import apiClient from './api/client';
import { useAuth } from './context/AuthContext';

function App() {
  const [cart, setCart] = useState([]);
  const { user } = useAuth();

  const loadCart = useCallback(async () => {
    if (!user) {
      setCart([]);
      return;
    }

    try {
      const res = await apiClient.get('/api/cart-items?expand=product');
      setCart(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load cart:', err);
      setCart([]);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage cart={cart} loadCart={loadCart} />} />
        <Route path="/login" element={<AuthPage />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <CheckoutPage cart={cart} loadCart={loadCart} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <OrdersPage cart={cart} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tracking"
          element={
            <ProtectedRoute>
              <TrackingPage cart={cart} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
