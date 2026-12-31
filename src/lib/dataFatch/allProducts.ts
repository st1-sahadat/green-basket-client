'use client'

import { useCallback, useEffect, useState } from "react";
import type { IProduct } from "@/lib/type";
import { createTimeoutSignal } from "@/lib/fetch-timeout";
import { sortProductsNewestFirst } from "@/lib/product";

const REQUEST_TIMEOUT_MS = 20000;

const extractProductList = (result: unknown): IProduct[] => {
    if (Array.isArray(result)) return result as IProduct[];
    if (!result || typeof result !== "object") return [];

    const payload = result as {
        data?: unknown;
        products?: unknown;
        dataProducts?: unknown;
    };

    if (Array.isArray(payload.data)) return payload.data as IProduct[];
    if (Array.isArray(payload.products)) return payload.products as IProduct[];
    if (payload.data && typeof payload.data === "object") {
        const nested = payload.data as { products?: unknown };
        if (Array.isArray(nested.products)) return nested.products as IProduct[];
    }
    return [];
};

export function useProducts() {
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadProducts = useCallback(async (parentSignal?: AbortSignal) => {
        setLoading(true);
        setError('');
        const timeout = createTimeoutSignal(REQUEST_TIMEOUT_MS, parentSignal);
        try {
            const response = await fetch("/api/backend/products", {
                cache: "no-store",
                credentials: "same-origin",
                signal: timeout.signal,
            });
            if (!response.ok) {
                let message = `Failed to fetch products (${response.status})`;
                try {
                    const errorBody = (await response.json()) as { message?: string };
                    if (errorBody?.message?.trim()) message = errorBody.message;
                } catch {
                    // Keep the status-based fallback message.
                }
                throw new Error(message);
            }

            const result: unknown = await response.json();
            setProducts(sortProductsNewestFirst(extractProductList(result)));
        } catch (err) {
            if (parentSignal?.aborted) return;
            if (timeout.didTimeout()) {
                setError(
                    'Loading products is taking too long. Please check your connection and try again.',
                );
                return;
            }
            if (err instanceof DOMException && err.name === "AbortError") return;
            setError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong while loading products.',
            );
        } finally {
            timeout.cleanup();
            if (!parentSignal?.aborted) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => {
            void loadProducts(controller.signal);
        }, 0);

        return () => {
            window.clearTimeout(timeoutId);
            controller.abort();
        };
    }, [loadProducts]);

    const refetch = useCallback(() => {
        void loadProducts();
    }, [loadProducts]);

    return { products, loading, error, refetch };
}
