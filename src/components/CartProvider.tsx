'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  sku: string;
  finish: string;
  unitPricePaise: number;
  image: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  addItem: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateQty: (productId: string, finish: string, qty: number) => void;
  removeItem: (productId: string, finish: string) => void;
  clearCart: () => void;
  lastAddedAt: number;
  lastRemovedAt: number;
  totalItems: number;
  subtotalPaise: number;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'cac_workshop_satchel_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [lastRemovedAt, setLastRemovedAt] = useState(0);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      } catch {
        // ignore storage errors
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [hydrated, items]);

  const addItem = (item: Omit<CartItem, 'quantity'>, qty = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === item.productId && i.finish === item.finish);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { ...item, quantity: qty }];
    });
    setLastAddedAt(Date.now());
  };

  const updateQty = (productId: string, finish: string, qty: number) => {
    if (qty <= 0) {
      removeItem(productId, finish);
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.productId === productId && i.finish === finish ? { ...i, quantity: qty } : i))
    );
  };

  const removeItem = (productId: string, finish: string) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.finish === finish)));
    setLastRemovedAt(Date.now());
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalPaise = items.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, isOpen, setIsOpen, addItem, updateQty, removeItem, clearCart, lastAddedAt, lastRemovedAt, totalItems, subtotalPaise }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
