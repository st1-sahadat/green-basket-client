"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { IProduct } from "@/lib/type";
import { getEffectivePrice, isProductInStock } from "@/lib/product";

export interface CartItem {
  product: IProduct;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  hydrated: boolean;
  addToCart: (product: IProduct, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

const CART_STORAGE_KEY = "greenbasket-cart";

const CartContext = createContext<CartContextValue | null>(null);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const parseStoredCart = (raw: string | null): CartItem[] => {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry): CartItem[] => {
      if (!isRecord(entry) || !isRecord(entry.product)) return [];

      const quantity = Number(entry.quantity);
      if (!Number.isFinite(quantity) || quantity <= 0) return [];

      const product = entry.product as unknown as IProduct;
      if (!product._id || !product.name) return [];

      return [{ product, quantity: Math.floor(quantity) }];
    });
  } catch {
    return [];
  }
};

const getStockLimit = (product: IProduct): number => {
  if (typeof product.stock === "number" && product.stock > 0) {
    return product.stock;
  }
  return Number.POSITIVE_INFINITY;
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setItems(parseStoredCart(window.localStorage.getItem(CART_STORAGE_KEY)));
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable (private mode or quota exceeded).
    }
  }, [items, hydrated]);

  const addToCart = useCallback((product: IProduct, quantity = 1) => {
    if (!isProductInStock(product)) return;

    const amount = Math.max(1, Math.floor(quantity));
    const stockLimit = getStockLimit(product);

    setItems((current) => {
      const existing = current.find((item) => item.product._id === product._id);

      if (existing) {
        return current.map((item) =>
          item.product._id === product._id
            ? {
                product: { ...item.product, ...product },
                quantity: Math.min(existing.quantity + amount, stockLimit),
              }
            : item,
        );
      }

      return [...current, { product, quantity: Math.min(amount, stockLimit) }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((current) =>
      current.filter((item) => item.product._id !== productId),
    );
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((current) =>
      current.flatMap((item) => {
        if (item.product._id !== productId) return [item];

        const nextQuantity = Math.floor(quantity);
        if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) return [];

        return [
          {
            ...item,
            quantity: Math.min(nextQuantity, getStockLimit(item.product)),
          },
        ];
      }),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = items.reduce(
      (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
      0,
    );

    return {
      items,
      totalItems,
      totalPrice,
      hydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
    };
  }, [items, hydrated, addToCart, removeFromCart, updateQuantity, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
