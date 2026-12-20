import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { getMockCartQuantity, setMockCartQuantity } from '../../lib/mockApi';

interface CartContextValue {
  readonly cartQuantity: number;
  readonly addToCart: (quantity: number) => number;
  readonly updateCartQuantity: (quantity: number) => number;
  readonly clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { readonly children: ReactNode }) {
  const [cartQuantity, setCartQuantityState] = useState<number>(() =>
    getMockCartQuantity(),
  );

  const addToCart = useCallback((quantity: number): number => {
    let next = 0;
    setCartQuantityState((prev) => {
      next = setMockCartQuantity(prev + quantity);
      return next;
    });
    return next;
  }, []);

  const updateCartQuantity = useCallback((quantity: number): number => {
    const next = setMockCartQuantity(quantity);
    setCartQuantityState(next);
    return next;
  }, []);

  const clearCart = useCallback((): void => {
    setMockCartQuantity(0);
    setCartQuantityState(0);
  }, []);

  return (
    <CartContext.Provider
      value={{ cartQuantity, addToCart, updateCartQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
