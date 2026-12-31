"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CircleAlert,
  CreditCard,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { authClient } from "@/lib/auth-client";
import {
  formatBDT,
  getEffectivePrice,
  getProductHref,
  getUnitLabel,
} from "@/lib/product";

const CartView = () => {
  const {
    items,
    totalItems,
    totalPrice,
    hydrated,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { data: session } = authClient.useSession();
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const runAction = async (key: string, action: () => Promise<void>) => {
    setActionError(null);
    setBusyKey(key);
    try {
      await action();
    } catch (error) {
      console.error("Cart request failed:", error);
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not update your cart. Please try again.",
      );
    } finally {
      setBusyKey(null);
    }
  };

  const displayName =
    session?.user?.name?.trim() || session?.user?.email?.trim() || "";

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
              Your basket
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Shopping Cart
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              {hydrated
                ? `${totalItems} ${totalItems === 1 ? "item" : "items"} in your cart`
                : "Loading your cart..."}
            </p>
            {displayName && (
              <p className="mt-1 text-xs text-gray-500">
                Signed in as{" "}
                <span className="font-semibold text-gray-700">
                  {displayName}
                </span>
              </p>
            )}
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 transition-colors hover:text-green-700"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Continue shopping
          </Link>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <CircleAlert
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{actionError}</span>
          </div>
        )}

        {!hydrated ? (
          <div className="mt-8 space-y-4" aria-hidden="true">
            {Array.from({ length: 2 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-4 rounded-2xl border border-green-100 p-4"
              >
                <div className="h-24 w-24 shrink-0 rounded-xl bg-green-50" />
                <div className="flex-1 space-y-3 py-2">
                  <div className="h-4 w-1/2 rounded bg-gray-100" />
                  <div className="h-3.5 w-1/3 rounded bg-gray-100" />
                  <div className="h-5 w-24 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-green-200 bg-green-50/40 px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
              <ShoppingCart className="h-8 w-8" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-xl font-bold text-gray-900">
              Your cart is empty
            </h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-gray-600">
              Add some fresh groceries and everyday essentials to get started.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => {
                const href = getProductHref(product);
                const unitLabel = getUnitLabel(product);
                const unitPrice = getEffectivePrice(product);
                const stockLimit =
                  typeof product.stock === "number" && product.stock > 0
                    ? product.stock
                    : Number.POSITIVE_INFINITY;
                const atStockLimit = quantity >= stockLimit;

                return (
                  <li
                    key={product._id}
                    className="flex flex-col gap-4 rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:flex-row"
                  >
                    <Link
                      href={href}
                      className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600"
                    >
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          width={160}
                          height={160}
                          unoptimized
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-green-600">
                          <Package className="h-8 w-8" aria-hidden="true" />
                        </span>
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <Link
                          href={href}
                          className="line-clamp-2 font-bold text-gray-900 transition-colors hover:text-green-600"
                        >
                          {product.name}
                        </Link>
                        {product.storeName && (
                          <p className="mt-1 text-xs text-gray-500">
                            {product.storeName}
                          </p>
                        )}
                        {unitLabel && (
                          <p className="mt-0.5 text-xs text-gray-500">
                            Unit: {unitLabel}
                          </p>
                        )}
                        <p className="mt-2 text-sm font-bold text-green-700">
                          {formatBDT(unitPrice)}
                          <span className="ml-1 text-xs font-normal text-gray-500">
                            each
                          </span>
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-4 sm:mt-0 sm:flex-col sm:items-end sm:gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(`decrease-${product._id}`, () =>
                                updateQuantity(product._id, quantity - 1),
                              )
                            }
                            disabled={busyKey !== null}
                            aria-label={`Decrease quantity of ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-green-200 text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span
                            className="min-w-9 text-center text-sm font-semibold text-gray-900"
                            aria-live="polite"
                          >
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(`increase-${product._id}`, () =>
                                updateQuantity(product._id, quantity + 1),
                              )
                            }
                            disabled={atStockLimit || busyKey !== null}
                            aria-label={`Increase quantity of ${product.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-green-200 text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3 sm:mt-1">
                          <span className="text-sm font-bold text-gray-900">
                            {formatBDT(unitPrice * quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void runAction(`remove-${product._id}`, () =>
                                removeFromCart(product._id),
                              )
                            }
                            disabled={busyKey !== null}
                            aria-label={`Remove ${product.name} from cart`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="rounded-2xl border border-green-100 bg-green-50/40 p-5 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-gray-600">Items ({totalItems})</dt>
                  <dd className="font-semibold text-gray-900">
                    {formatBDT(totalPrice)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-gray-600">Delivery</dt>
                  <dd className="font-medium text-green-700">
                    Calculated at checkout
                  </dd>
                </div>
                <div className="border-t border-green-100 pt-3">
                  <div className="flex items-baseline justify-between">
                    <dt className="text-base font-bold text-gray-900">Total</dt>
                    <dd className="text-xl font-bold text-green-700">
                      {formatBDT(totalPrice)}
                    </dd>
                  </div>
                </div>
              </dl>

              <Link
                href="/checkout"
                className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                Proceed to Checkout
              </Link>
              <Link
                href="/shop"
                className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-green-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
              >
                Continue Shopping
              </Link>
              <button
                type="button"
                onClick={() => void runAction("clear", () => clearCart())}
                disabled={busyKey !== null}
                className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg border border-green-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busyKey === "clear" ? "Clearing..." : "Clear Cart"}
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export const CartPageSkeleton = () => {
  return (
    <div
      className="bg-white"
      aria-busy="true"
      aria-label="Loading your cart"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3" aria-hidden="true">
            <div className="h-3 w-24 animate-pulse rounded bg-green-100" />
            <div className="h-9 w-56 animate-pulse rounded bg-gray-100" />
            <div className="h-4 w-36 animate-pulse rounded bg-gray-100" />
          </div>
          <div className="h-4 w-32 animate-pulse rounded bg-gray-100" aria-hidden="true" />
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start">
          <div className="space-y-4" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse gap-4 rounded-2xl border border-green-100 bg-white p-4 shadow-sm"
              >
                <div className="h-24 w-24 shrink-0 rounded-xl bg-green-50" />
                <div className="flex-1 space-y-3 py-2">
                  <div className="h-4 w-1/2 rounded bg-gray-100" />
                  <div className="h-3.5 w-1/3 rounded bg-gray-100" />
                  <div className="h-5 w-24 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
          <div
            className="h-72 animate-pulse rounded-2xl border border-green-100 bg-green-50/40"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
};

export default CartView;
