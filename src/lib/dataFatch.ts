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

export default useProducts;


