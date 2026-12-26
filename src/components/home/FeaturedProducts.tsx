"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import {
  ProductEmpty,
  ProductError,
  ProductGridSkeleton,
} from "@/components/shop/ProductStates";
import Reveal from "./Reveal";
import type { IProduct } from "@/lib/type";

interface FeaturedProductsProps {
  products: IProduct[];
  loading: boolean;
  error: string;
}

const FeaturedProducts = ({
  products,
  loading,
  error,
}: FeaturedProductsProps) => {
  const featured = products.filter((product) => product.isFeatured);
  const displayProducts = featured.length > 0 ? featured : products.slice(0, 8);

  return (
    <section
      className="bg-white py-14 sm:py-20"
      aria-labelledby="featured-products-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
              Handpicked for you
            </span>
            <h2
              id="featured-products-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
            >
              Featured Products
            </h2>
            <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
              Fresh favorites and everyday essentials our customers love.
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-green-600 transition-colors hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40 sm:self-auto"
          >
            View all products
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <div className="mt-8">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <ProductError message={error} />
          ) : displayProducts.length === 0 ? (
            <ProductEmpty
              title="No featured products yet"
              message="We're restocking the shelves. Browse the shop to see everything available now."
              action={
                <Link
                  href="/shop"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                >
                  Go to Shop
                </Link>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayProducts.map((product, index) => (
                <Reveal
                  key={product._id}
                  delay={Math.min(index * 0.05, 0.25)}
                  className="h-full"
                >
                  <ProductCard product={product} className="h-full" />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FeaturedProducts;
