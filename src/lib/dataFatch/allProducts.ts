'use client'

import { useCallback, useEffect, useState } from "react";
import type { IProduct } from "@/lib/type";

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

    const loadProducts = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError('');
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URI}/api/v1/products`, {
                cache: "no-store",
                signal,
            });
            if (!response.ok) {
                throw new Error(`Failed to fetch products (${response.status})`);
            }

            const result: unknown = await response.json();
            setProducts(extractProductList(result));
        } catch (err) {
            if (err instanceof DOMException && err.name === "AbortError") return;
            setError(
                err instanceof Error
                    ? err.message
                    : 'Something went wrong while loading products.',
            );
        } finally {
            if (!signal?.aborted) setLoading(false);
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
