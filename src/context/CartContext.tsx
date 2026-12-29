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
  addToCart: (product: IProduct, quantity?: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = "green-basket-cart";

const getStockLimit = (product: IProduct): number => {
  if (typeof product.stock === "number" && product.stock > 0) {
    return product.stock;
  }
  return Number.POSITIVE_INFINITY;
};

const loadCartFromStorage = (): CartItem[] => {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.flatMap((entry): CartItem[] => {
      if (!entry || typeof entry !== "object") return [];
      const record = entry as { product?: unknown; quantity?: unknown };
      const product = record.product as IProduct | undefined;
      const quantity = Math.floor(Number(record.quantity));

      if (
        !product ||
        typeof product !== "object" ||
        typeof product._id !== "string" ||
        !product._id.trim() ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        return [];
      }

      return [
        {
          product,
          quantity: Math.min(quantity, getStockLimit(product)),
        },
      ];
    });
  } catch (error) {
    console.error("Failed to read cart from localStorage:", error);
    return [];
  }
};

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Cart lives only in the browser's localStorage (no server collection).
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setItems(loadCartFromStorage());
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;

    try {
      if (items.length === 0) {
        window.localStorage.removeItem(CART_STORAGE_KEY);
      } else {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      }
    } catch (error) {
      console.error("Failed to save cart to localStorage:", error);
    }
  }, [items, hydrated]);

  const addToCart = useCallback(
    async (product: IProduct, quantity = 1) => {
      if (!isProductInStock(product)) return;

      const amount = Math.max(1, Math.floor(quantity));
      const stockLimit = getStockLimit(product);

      setItems((current) => {
        const existing = current.find(
          (item) => item.product._id === product._id,
        );

        if (existing) {
          return current.map((item) =>
            item.product._id === product._id
              ? {
                  ...item,
                  product: { ...item.product, ...product },
                  quantity: Math.min(item.quantity + amount, stockLimit),
                }
              : item,
          );
        }

        return [
          ...current,
          {
            product,
            quantity: Math.min(amount, stockLimit),
          },
        ];
      });
    },
    [],
  );

  const removeFromCart = useCallback(async (productId: string) => {
    setItems((current) =>
      current.filter((item) => item.product._id !== productId),
    );
  }, []);

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const nextQuantity = Math.floor(quantity);

      if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
        setItems((current) =>
          current.filter((item) => item.product._id !== productId),
        );
        return;
      }

      setItems((current) =>
        current.map((item) =>
          item.product._id === productId
            ? {
                ...item,
                quantity: Math.min(nextQuantity, getStockLimit(item.product)),
              }
            : item,
        ),
      );
    },
    [],
  );

  const clearCart = useCallback(async () => {
    setItems([]);
  }, []);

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
  }, [
    items,
    hydrated,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
