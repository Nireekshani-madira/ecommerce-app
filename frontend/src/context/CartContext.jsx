import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const GUEST_CART_KEY = 'guestCart';

const readGuestCart = () => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState([]); // normalized: [{ product, quantity }]
  const [cartLoading, setCartLoading] = useState(false);

  const fetchAuthCart = useCallback(async () => {
    setCartLoading(true);
    try {
      const { data } = await api.get('/cart');
      const normalized = (data.cart.items || [])
        .filter((i) => i.product) // drop items whose product may have been removed
        .map((i) => ({ product: i.product, quantity: i.quantity }));
      setItems(normalized);
    } catch (err) {
      console.error('Failed to fetch cart', err);
      setItems([]);
    } finally {
      setCartLoading(false);
    }
  }, []);

  // Core "reset rule": whenever we resolve into an authenticated session,
  // wipe any guest cart and load a fresh, user-specific cart from the DB.
  // Whenever there is no authenticated user, fall back to the local guest cart.
  useEffect(() => {
    if (authLoading) return;

    if (user) {
      localStorage.removeItem(GUEST_CART_KEY);
      fetchAuthCart();
    } else {
      setItems(readGuestCart());
    }
  }, [user, authLoading, fetchAuthCart]);

  const addToCart = async (product, quantity = 1) => {
    if (product.stockStatus === 'Out of Stock') {
      alert('Product is out of stock');
      return;
    }

    if (user) {
      try {
        const { data } = await api.post('/cart/items', { productId: product._id, quantity });
        const normalized = (data.cart.items || [])
          .filter((i) => i.product)
          .map((i) => ({ product: i.product, quantity: i.quantity }));
        setItems(normalized);
      } catch (err) {
        const message = err.response?.data?.message || 'Could not add product to cart';
        alert(message);
      }
    } else {
      setItems((prev) => {
        const existing = prev.find((i) => i.product._id === product._id);
        let next;
        if (existing) {
          next = prev.map((i) =>
            i.product._id === product._id ? { ...i, quantity: i.quantity + quantity } : i
          );
        } else {
          next = [...prev, { product, quantity }];
        }
        writeGuestCart(next);
        return next;
      });
    }
  };

  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;

    if (user) {
      try {
        const { data } = await api.put(`/cart/items/${productId}`, { quantity });
        const normalized = (data.cart.items || [])
          .filter((i) => i.product)
          .map((i) => ({ product: i.product, quantity: i.quantity }));
        setItems(normalized);
      } catch (err) {
        const message = err.response?.data?.message || 'Could not update quantity';
        alert(message);
      }
    } else {
      setItems((prev) => {
        const next = prev.map((i) =>
          i.product._id === productId ? { ...i, quantity } : i
        );
        writeGuestCart(next);
        return next;
      });
    }
  };

  const removeFromCart = async (productId) => {
    if (user) {
      try {
        const { data } = await api.delete(`/cart/items/${productId}`);
        const normalized = (data.cart.items || [])
          .filter((i) => i.product)
          .map((i) => ({ product: i.product, quantity: i.quantity }));
        setItems(normalized);
      } catch (err) {
        console.error('Failed to remove item', err);
      }
    } else {
      setItems((prev) => {
        const next = prev.filter((i) => i.product._id !== productId);
        writeGuestCart(next);
        return next;
      });
    }
  };

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = items.reduce((sum, i) => sum + i.quantity * (i.product?.price || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        cartLoading,
        isGuest: !user,
        addToCart,
        updateQuantity,
        removeFromCart,
        cartCount,
        cartTotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
};
