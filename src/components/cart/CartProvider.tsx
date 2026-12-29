"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { ExplorerProduct } from "@/lib/kronan/models";

export interface CartItem {
  product: ExplorerProduct;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  total: number;
  addProduct: (product: ExplorerProduct) => void;
  changeQuantity: (sku: string, quantity: number) => void;
  removeProduct: (sku: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "maltidaplan.cart";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      try {
        setItems(JSON.parse(saved) as CartItem[]);
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => {
      const price = item.product.onSale
        ? item.product.discountedPrice
        : item.product.price;
      return sum + price * item.quantity;
    }, 0),
    addProduct: (product) => {
      setItems((current) => {
        const existing = current.find((item) => item.product.sku === product.sku);
        if (existing) {
          return current.map((item) =>
            item.product.sku === product.sku
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...current, { product, quantity: 1 }];
      });
    },
    changeQuantity: (sku, quantity) => {
      setItems((current) =>
        quantity > 0
          ? current.map((item) =>
              item.product.sku === sku ? { ...item, quantity } : item
            )
          : current.filter((item) => item.product.sku !== sku)
      );
    },
    removeProduct: (sku) => {
      setItems((current) => current.filter((item) => item.product.sku !== sku));
    },
    clearCart: () => setItems([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
