'use client'

import { useEffect, useState } from "react";
import { IProduct } from "../lib/type";

export function useProducts() {
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URI}/api/v1/products`);
                if (!response.ok) {
                    throw new Error(`Failed to fetch products (${response.status})`);
                }

                const result = await response.json();
                const productList = Array.isArray(result)
                    ? result
                    : Array.isArray(result?.data)
                        ? result.data
                        : Array.isArray(result?.data?.products)
                            ? result.data.products
                            : Array.isArray(result?.products)
                                ? result.products
                                : [];

                setProducts(productList);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Something went wrong');
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return { products, loading, error };
}


// Returns one service by its id.
// Returns null when the service does not exist.
export async function getProductById(id: string): Promise< IProduct | null> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URI}/api/v1/products/${id}`, {
    cache: "no-store",
  });

  if (res.status === 404) {
    return null;
  }

  if (!res.ok) {
    throw new Error(`Could not load the service (status ${res.status}).`);
  }

  const body = await res.json();
  return body.data;
}


