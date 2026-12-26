"use client";

import { useMemo } from "react";
import Link from "next/link";
import ProductCard from "@/components/shop/ProductCard";
import {
  ProductEmpty,
  ProductError,
  ProductGridSkeleton,
} from "@/components/shop/ProductStates";
import { useProducts } from "@/lib/dataFatch/allProducts";

const CATEGORIES = ["All Products", "Fruits", "Cosmetics", "Monohori"] as const;
type Category = (typeof CATEGORIES)[number];

const normalizeCategory = (value: string | null): Category => {
  if (!value) return "All Products";
  const match = CATEGORIES.find(
    (category) => category.toLowerCase() === value.trim().toLowerCase(),
  );
  return match ?? "All Products";
};

const categoryHref = (category: Category) =>
  category === "All Products"
    ? "/shop"
    : `/shop?category=${encodeURIComponent(category)}`;

interface ShopViewProps {
  category: string | null;
}

const ShopView = ({ category }: ShopViewProps) => {
  const { products, loading, error } = useProducts();
  const activeCategory = normalizeCategory(category);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "All Products") return products;
    return products.filter(
      (product) =>
        (product.category ?? "").trim().toLowerCase() ===
        activeCategory.toLowerCase(),
    );
  }, [products, activeCategory]);

  const showEmpty = !loading && !error && filteredProducts.length === 0;

  return (
    <div className="bg-white">
      <section className="border-b border-green-100 bg-linear-to-br from-green-50 via-white to-green-50/70">
        <div className="mx-auto max-w-7xl px-4 py-10 text-center sm:px-6 lg:px-8 lg:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
            GreenBasket Shop
          </p>
          <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            Shop Fresh &amp; Everyday Essentials
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
            Explore fresh fruits, quality cosmetics, and daily monohori
            products at the best prices. Handpicked for your family, delivered
            with care from GreenBasket.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex flex-wrap items-center gap-2"
            aria-label="Filter products by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = category === activeCategory;
              return (
                <Link
                  key={category}
                  href={categoryHref(category)}
                  scroll={false}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex h-10 items-center justify-center rounded-full border px-4 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
                    isActive
                      ? "border-green-600 bg-green-600 text-white shadow-sm"
                      : "border-green-100 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                  }`}
                >
                  {category}
                </Link>
              );
            })}
          </div>

          {!loading && !error && (
            <p className="text-sm text-gray-500" aria-live="polite">
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {filteredProducts.length}
              </span>{" "}
              {filteredProducts.length === 1 ? "product" : "products"}
              {activeCategory !== "All Products" && (
                <>
                  {" "}
                  in{" "}
                  <span className="font-semibold text-green-700">
                    {activeCategory}
                  </span>
                </>
              )}
            </p>
          )}
        </div>

        <div className="mt-8">
          {loading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <ProductError message={error} />
          ) : showEmpty ? (
            <ProductEmpty
              title={
                activeCategory === "All Products"
                  ? "No products available"
                  : `No ${activeCategory.toLowerCase()} found`
              }
              message={
                activeCategory === "All Products"
                  ? "There are no products in the shop right now. Please check back soon."
                  : `We couldn't find any products in the ${activeCategory} category. Try browsing all products instead.`
              }
              action={
                activeCategory !== "All Products" ? (
                  <Link
                    href="/shop"
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                  >
                    View All Products
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShopView;
