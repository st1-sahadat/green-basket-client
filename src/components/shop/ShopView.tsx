"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal, Star, X } from "lucide-react";
import ProductCard from "@/components/shop/ProductCard";
import {
  ProductEmpty,
  ProductError,
  ProductGridSkeleton,
} from "@/components/shop/ProductStates";
import { useProducts } from "@/lib/dataFatch/allProducts";
import {
  getEffectivePrice,
  hasProductDiscount,
  isProductInStock,
} from "@/lib/product";
import type { IProduct } from "@/lib/type";

const CATEGORIES = ["Fruits", "Cosmetics", "Monohori"] as const;

const SORT_OPTIONS = [
  { value: "default", label: "Default" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name", label: "Name (A–Z)" },
  { value: "rating", label: "Rating (High to Low)" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

const normalizeCategory = (value: string | null): string => {
  if (!value) return "";
  const match = CATEGORIES.find(
    (category) => category.toLowerCase() === value.trim().toLowerCase(),
  );
  return match ?? "";
};

const normalizeSort = (value: string | null): SortValue => {
  const match = SORT_OPTIONS.find((option) => option.value === value);
  return match ? match.value : "default";
};

const parsePrice = (value: string | null): number | null => {
  if (!value || value.trim() === "") return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
};

const ShopView = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { products, loading, error, refetch } = useProducts();

  const urlSearch = searchParams.get("search") ?? "";
  const urlCategory = normalizeCategory(searchParams.get("category"));
  const urlMinPrice = searchParams.get("minPrice") ?? "";
  const urlMaxPrice = searchParams.get("maxPrice") ?? "";
  const urlDiscount =
    searchParams.get("discount") === "1" || searchParams.get("discount") === "true";
  const urlInStock =
    searchParams.get("inStock") === "1" || searchParams.get("inStock") === "true";
  const urlSort = normalizeSort(searchParams.get("sort"));

  const [searchDraft, setSearchDraft] = useState({
    value: urlSearch,
    urlValue: urlSearch,
  });
  const [minDraft, setMinDraft] = useState({
    value: urlMinPrice,
    urlValue: urlMinPrice,
  });
  const [maxDraft, setMaxDraft] = useState({
    value: urlMaxPrice,
    urlValue: urlMaxPrice,
  });

  // Keep drafts editable while also allowing URL changes (Clear Filters,
  // back/forward) to replace stale draft values without a setState-in-effect.
  const searchText =
    searchDraft.urlValue === urlSearch ? searchDraft.value : urlSearch;
  const minText = minDraft.urlValue === urlMinPrice ? minDraft.value : urlMinPrice;
  const maxText = maxDraft.urlValue === urlMaxPrice ? maxDraft.value : urlMaxPrice;

  const setSearchText = (value: string) =>
    setSearchDraft({ value, urlValue: urlSearch });
  const setMinText = (value: string) =>
    setMinDraft({ value, urlValue: urlMinPrice });
  const setMaxText = (value: string) =>
    setMaxDraft({ value, urlValue: urlMaxPrice });

  const applyParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      });
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  // Debounce the text/number inputs so every keystroke updates the shareable URL.
  useEffect(() => {
    if (searchText === urlSearch) return;
    const timer = window.setTimeout(() => {
      applyParams({ search: searchText.trim() || null });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchText, urlSearch, applyParams]);

  useEffect(() => {
    if (minText === urlMinPrice) return;
    const timer = window.setTimeout(() => {
      applyParams({ minPrice: minText.trim() || null });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [minText, urlMinPrice, applyParams]);

  useEffect(() => {
    if (maxText === urlMaxPrice) return;
    const timer = window.setTimeout(() => {
      applyParams({ maxPrice: maxText.trim() || null });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [maxText, urlMaxPrice, applyParams]);

  const clearFilters = useCallback(() => {
    setSearchText("");
    setMinText("");
    setMaxText("");
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    applyParams({ search: searchText.trim() || null });
  };

  const minPrice = parsePrice(urlMinPrice);
  const maxPrice = parsePrice(urlMaxPrice);
  const priceRangeInvalid =
    minPrice !== null && maxPrice !== null && minPrice > maxPrice;

  const hasActiveFilters = Boolean(
    urlSearch ||
      urlCategory ||
      minPrice !== null ||
      maxPrice !== null ||
      urlDiscount ||
      urlInStock ||
      urlSort !== "default",
  );

  const filteredProducts = useMemo(() => {
    const query = urlSearch.trim().toLowerCase();

    const filtered = products.filter((product) => {
      if (query) {
        const haystack = [
          product.name,
          product.category,
          product.storeName,
          product.brand,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      if (
        urlCategory &&
        (product.category ?? "").trim().toLowerCase() !==
          urlCategory.toLowerCase()
      ) {
        return false;
      }

      const price = getEffectivePrice(product);
      if (minPrice !== null && price < minPrice) return false;
      if (maxPrice !== null && price > maxPrice) return false;

      if (urlDiscount && !hasProductDiscount(product)) return false;
      if (urlInStock && !isProductInStock(product)) return false;

      return true;
    });

    const sorted = [...filtered];
    switch (urlSort) {
      case "price-asc":
        sorted.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case "price-desc":
        sorted.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case "name":
        sorted.sort((a, b) =>
          (a.name ?? "").localeCompare(b.name ?? "", undefined, {
            sensitivity: "base",
          }),
        );
        break;
      case "rating":
        sorted.sort(
          (a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0),
        );
        break;
      default:
        break;
    }
    return sorted;
  }, [
    products,
    urlSearch,
    urlCategory,
    minPrice,
    maxPrice,
    urlDiscount,
    urlInStock,
    urlSort,
  ]);

  const showEmpty = !loading && !error && filteredProducts.length === 0;
  const activeCategoryLabel = urlCategory || "All Products";

  const inputClass =
    "h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-200";

  const renderProductCard = (product: IProduct) => (
    <ProductCard key={product._id} product={product} />
  );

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
        <div className="grid gap-6 lg:grid-cols-[280px_1fr] lg:items-start">
          {/* Filters */}
          <aside className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
                <SlidersHorizontal className="h-4 w-4 text-green-600" aria-hidden="true" />
                Filters
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-green-700 transition-colors hover:text-green-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear all
                </button>
              )}
            </div>

            <form onSubmit={handleSearchSubmit} className="mt-4" role="search">
              <label
                htmlFor="shop-search"
                className="block text-xs font-semibold uppercase tracking-wide text-gray-500"
              >
                Search
              </label>
              <div className="relative mt-1.5">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  id="shop-search"
                  type="search"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Name, category, store, brand..."
                  className={`${inputClass} pl-9 pr-9`}
                />
                {searchText && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchText("");
                      applyParams({ search: null });
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </form>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Category
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyParams({ category: null })}
                  aria-pressed={urlCategory === ""}
                  className={`inline-flex h-9 items-center justify-center rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
                    urlCategory === ""
                      ? "border-green-600 bg-green-600 text-white shadow-sm"
                      : "border-green-100 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                  }`}
                >
                  All Products
                </button>
                {CATEGORIES.map((category) => {
                  const active = urlCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() =>
                        applyParams({ category: active ? null : category })
                      }
                      aria-pressed={active}
                      className={`inline-flex h-9 items-center justify-center rounded-full border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
                        active
                          ? "border-green-600 bg-green-600 text-white shadow-sm"
                          : "border-green-100 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Price range (BDT)
              </p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="min-price" className="sr-only">
                    Minimum price
                  </label>
                  <input
                    id="min-price"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={minText}
                    onChange={(event) => setMinText(event.target.value)}
                    placeholder="Min"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="max-price" className="sr-only">
                    Maximum price
                  </label>
                  <input
                    id="max-price"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="1"
                    value={maxText}
                    onChange={(event) => setMaxText(event.target.value)}
                    placeholder="Max"
                    className={inputClass}
                  />
                </div>
              </div>
              {priceRangeInvalid && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-amber-600">
                  Minimum price is higher than maximum price.
                </p>
              )}
            </div>

            <div className="mt-5 space-y-3 border-t border-green-50 pt-5">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={urlDiscount}
                  onChange={(event) =>
                    applyParams({ discount: event.target.checked ? "1" : null })
                  }
                  className="h-4 w-4 rounded border-gray-300 accent-green-600"
                />
                Discounted products only
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-gray-700">
                <input
                  type="checkbox"
                  checked={urlInStock}
                  onChange={(event) =>
                    applyParams({ inStock: event.target.checked ? "1" : null })
                  }
                  className="h-4 w-4 rounded border-gray-300 accent-green-600"
                />
                In-stock products only
              </label>
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {activeCategoryLabel}
                </h2>
                {!loading && !error && (
                  <p className="mt-1 text-sm text-gray-500" aria-live="polite">
                    Showing{" "}
                    <span className="font-semibold text-gray-800">
                      {filteredProducts.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-gray-800">
                      {products.length}
                    </span>{" "}
                    {products.length === 1 ? "product" : "products"}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="shop-sort"
                  className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-gray-500"
                >
                  Sort by
                </label>
                <select
                  id="shop-sort"
                  value={urlSort}
                  onChange={(event) =>
                    applyParams({
                      sort:
                        event.target.value === "default"
                          ? null
                          : event.target.value,
                    })
                  }
                  className="h-10 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition-colors focus:border-green-500 focus:ring-2 focus:ring-green-200"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <ProductGridSkeleton count={8} />
              ) : error ? (
                <ProductError message={error} onRetry={refetch} />
              ) : showEmpty ? (
                <ProductEmpty
                  title={hasActiveFilters ? "No products found" : "No products available"}
                  message={
                    hasActiveFilters
                      ? "We couldn't find any products matching your search and filters. Try adjusting them or clear all filters to see everything."
                      : "There are no products in the shop right now. Please check back soon."
                  }
                  action={
                    hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                      >
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        Clear Filters
                      </button>
                    ) : undefined
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map(renderProductCard)}
                </div>
              )}
            </div>

            {urlSort === "rating" && !loading && !error && products.length > 0 && (
              <p className="mt-4 flex items-center gap-1.5 text-xs text-gray-400">
                <Star className="h-3.5 w-3.5" aria-hidden="true" />
                Products are ranked by their average customer rating.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopView;
