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
import { authClient } from "@/lib/auth-client";
import {
  clearBookings,
  createBooking,
  deleteBooking,
  getBookings,
  updateBooking,
} from "@/lib/booking";

export interface CartItem {
  product: IProduct;
  quantity: number;
  bookingId: string;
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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const getStockLimit = (product: IProduct): number => {
  if (typeof product.stock === "number" && product.stock > 0) {
    return product.stock;
  }
  return Number.POSITIVE_INFINITY;
};

const fetchAllProducts = async (): Promise<IProduct[]> => {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URI;
  if (!baseUrl) {
    throw new Error("Product API URL is not configured.");
  }

  const res = await fetch(`${baseUrl}/api/v1/products`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Could not load products (status ${res.status}).`);
  }

  const body: unknown = await res.json();
  if (Array.isArray(body)) {
    return body.filter(isRecord) as unknown as IProduct[];
  }
  if (isRecord(body) && Array.isArray(body.data)) {
    return body.data.filter(isRecord) as unknown as IProduct[];
  }
  return [];
};

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user?.id ?? null;

  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (isPending) return;

    let cancelled = false;

    if (!userId) {
      queueMicrotask(() => {
        if (cancelled) return;
        setItems([]);
        setHydrated(true);
      });
      return () => {
        cancelled = true;
      };
    }

    queueMicrotask(() => {
      if (!cancelled) setHydrated(false);
    });

    const loadCart = async () => {
      try {
        const [bookings, products] = await Promise.all([
          getBookings(userId),
          fetchAllProducts(),
        ]);
        if (cancelled) return;

        const productById = new Map(
          products.map((product) => [String(product._id), product]),
        );

        const nextItems = bookings.flatMap((booking): CartItem[] => {
          const product = productById.get(booking.productId);
          if (!product) return [];
          return [
            {
              product,
              quantity: booking.quantity,
              bookingId: booking._id,
            },
          ];
        });

        setItems(nextItems);
      } catch (error) {
        console.error("Failed to load cart bookings:", error);
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setHydrated(true);
      }
    };

    void loadCart();
    return () => {
      cancelled = true;
    };
  }, [userId, isPending]);

  const addToCart = useCallback(
    async (product: IProduct, quantity = 1) => {
      if (!isProductInStock(product)) return;
      if (!userId) {
        throw new Error("Please sign in to add products to your cart.");
      }

      const amount = Math.max(1, Math.floor(quantity));
      const booking = await createBooking(userId, product._id, amount);
      const stockLimit = getStockLimit(product);

      setItems((current) => {
        const existing = current.find(
          (item) => item.product._id === product._id,
        );
        const nextQuantity = Math.min(booking.quantity, stockLimit);

        if (existing) {
          return current.map((item) =>
            item.product._id === product._id
              ? {
                  ...item,
                  product: { ...item.product, ...product },
                  quantity: nextQuantity,
                  bookingId: booking._id,
                }
              : item,
          );
        }

        return [
          ...current,
          { product, quantity: nextQuantity, bookingId: booking._id },
        ];
      });
    },
    [userId],
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!userId) return;
      const existing = items.find(
        (item) => item.product._id === productId,
      );
      if (!existing) return;

      await deleteBooking(existing.bookingId);
      setItems((current) =>
        current.filter((item) => item.product._id !== productId),
      );
    },
    [items, userId],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!userId) return;
      const existing = items.find(
        (item) => item.product._id === productId,
      );
      if (!existing) return;

      const nextQuantity = Math.floor(quantity);
      if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
        await deleteBooking(existing.bookingId);
        setItems((current) =>
          current.filter((item) => item.product._id !== productId),
        );
        return;
      }

      const clamped = Math.min(
        nextQuantity,
        getStockLimit(existing.product),
      );
      const booking = await updateBooking(existing.bookingId, clamped);
      setItems((current) =>
        current.map((item) =>
          item.product._id === productId
            ? { ...item, quantity: booking.quantity }
            : item,
        ),
      );
    },
    [items, userId],
  );

  const clearCart = useCallback(async () => {
    if (!userId) {
      setItems([]);
      return;
    }
    await clearBookings(userId);
    setItems([]);
  }, [userId]);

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
