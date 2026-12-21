import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { activeStore, API_URL } from '../domainConfig';

export const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [storeData, setStoreData] = useState({
    menus: [],
    banners: [],
    categories: [],
    products: [],
    symbol: activeStore.symbol,
  });
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_URL}/storefront?currency=${activeStore.currency}`)
      .then((res) => setStoreData(res.data))
      .catch((err) => console.error(err));
  }, []);

  const addToCart = (item) => setCart([...cart, item]);
  const removeFromCart = (index) => setCart(cart.filter((_, i) => i !== index));
  const clearCart = () => setCart([]);

  return (
    <StoreContext.Provider
      value={{ storeData, cart, setCart, addToCart, removeFromCart, clearCart, user, setUser, activeStore }}
    >
      {children}
    </StoreContext.Provider>
  );
}
