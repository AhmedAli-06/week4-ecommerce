import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

function readCart() {
  try { return JSON.parse(localStorage.getItem('cart') || '[]'); }
  catch { return []; }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart());

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  const add = (product, quantity = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.product === product._id);
      if (found) {
        return prev.map((i) => i.product === product._id ? { ...i, quantity: i.quantity + quantity } : i);
      }
      return [...prev, { product: product._id, name: product.name, price: product.price, quantity }];
    });
  };

  const setQty = (productId, quantity) => {
    setItems((prev) => prev.map((i) => i.product === productId ? { ...i, quantity: Math.max(1, quantity) } : i));
  };

  const remove = (productId) => setItems((prev) => prev.filter((i) => i.product !== productId));

  const clear = () => setItems([]);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, add, setQty, remove, clear, count }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
