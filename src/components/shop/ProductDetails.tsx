"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  CircleAlert,
  Package,
  RefreshCw,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import AddToCartButton from "@/components/shop/AddToCartButton";
import {
  ProductDetailsSkeleton,
  ProductEmpty,
} from "@/components/shop/ProductStates";
import { authClient } from "@/lib/auth-client";
import { useProductById } from "@/lib/dataFatch/productById";
import {
  formatBDT,
  getEffectivePrice,
  getUnitLabel,
  hasProductDiscount,
  isProductInStock,
} from "@/lib/product";

const ProductDetails = ({ productId }: { productId: string }) => {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const user = session?.user;
  const { product, loading, error, notFound, refetch } =
    useProductById(productId);

  // Guests are sent to sign in and returned to this product afterwards.
  useEffect(() => {
    if (sessionPending || user) return;
    const callbackUrl = `/products/${encodeURIComponent(productId)}`;
    router.replace(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }, [sessionPending, user, router, productId]);

  // Keep the skeleton visible while the session is resolving/redirecting so
  // guests never see a flash of product content.
  if (sessionPending || !user || loading) {
    return <ProductDetailsSkeleton />;
  }

  if (error) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <div
            role="alert"
            className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <CircleAlert
                className="mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  We couldn&apos;t load this product.
                </p>
                <p className="mt-0.5 leading-6">{error}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <button
                type="button"
                onClick={refetch}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </button>
              <Link
                href="/shop"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-green-600 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
              >
                Back to Shop
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <ProductEmpty
            title="Product not found"
            message="The product you are looking for doesn't exist or may have been removed."
            action={
              <Link
                href="/shop"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Shop
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const hasDiscount = hasProductDiscount(product);
  const discountPercent = Number(product.discountPercent) || 0;
  const effectivePrice = getEffectivePrice(product);
  const regularPrice = Number(product.price) || 0;
  const savings = hasDiscount ? regularPrice - effectivePrice : 0;
  const inStock = isProductInStock(product);
  const availabilityLabel =
    product.availability?.trim() || (inStock ? "In Stock" : "Out of Stock");
  const unitLabel = getUnitLabel(product);
  const ratingValue = Number(product.rating);
  const hasRating = Number.isFinite(ratingValue) && ratingValue > 0;
  const tags = Array.isArray(product.tags) ? product.tags : [];

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500"
        >
          <Link
            href="/"
            className="rounded-sm transition-colors hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40"
          >
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href="/shop"
            className="rounded-sm transition-colors hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40"
          >
            Shop
          </Link>
          <span aria-hidden="true">/</span>
          <span
            aria-current="page"
            className="max-w-60 truncate font-medium text-gray-800 sm:max-w-md"
          >
            {product.name}
          </span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Product image */}
          <div className="relative self-start overflow-hidden rounded-2xl border border-green-100 bg-green-50/50 lg:sticky lg:top-24">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                width={900}
                height={900}
                priority
                unoptimized
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center text-green-600">
                <Package className="h-16 w-16" aria-hidden="true" />
              </div>
            )}

            {hasDiscount && (
              <span
                className="absolute left-4 top-4 rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white shadow-sm"
                aria-label={`${discountPercent}% discount`}
              >
                {discountPercent}% OFF
              </span>
            )}

            {!inStock && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-base font-semibold text-white">
                Out of Stock
              </span>
            )}
          </div>

          {/* Product information */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              {product.category && (
                <Badge
                  variant="secondary"
                  className="bg-green-50 text-green-700"
                >
                  {product.category}
                </Badge>
              )}
              {product.subCategory && (
                <Badge variant="outline">{product.subCategory}</Badge>
              )}
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  inStock
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {inStock ? (
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {availabilityLabel}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              {product.name}
            </h1>

            {product.storeName && (
              <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                <Store className="h-4 w-4 text-green-600" aria-hidden="true" />
                Sold by{" "}
                <span className="font-semibold text-gray-800">
                  {product.storeName}
                </span>
              </p>
            )}

            {hasRating && (
              <div className="mt-3 flex items-center gap-1.5 text-sm text-gray-600">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                <span className="font-semibold text-gray-900">
                  {ratingValue.toFixed(1)}
                </span>
                <span>
                  ({Number(product.totalReviews) || 0}{" "}
                  {Number(product.totalReviews) === 1 ? "review" : "reviews"})
                </span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-green-700 sm:text-4xl">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatBDT(regularPrice)}
                  </span>
                  {savings > 0 && (
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                      Save {formatBDT(savings)}
                    </span>
                  )}
                </>
              )}
            </div>
            {hasDiscount && (
              <p className="mt-1 text-xs text-gray-500">
                {discountPercent}% discount applied
              </p>
            )}

            <p className="mt-6 text-base leading-7 text-gray-600">
              {product.description || "No description available."}
            </p>

            {tags.length > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Tag className="h-4 w-4 text-green-600" aria-hidden="true" />
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-green-100 bg-green-50/60 px-2.5 py-1 text-xs font-medium text-green-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <AddToCartButton
                product={product}
                size="lg"
                className="w-full sm:w-auto sm:min-w-48"
              />
              <Link
                href="/shop"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-green-600 px-5 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Shop
              </Link>
            </div>

            <dl className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl border border-green-100 bg-green-50/40 p-5 text-sm sm:grid-cols-2">
              {product.category && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Category
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {product.category}
                  </dd>
                </div>
              )}
              {unitLabel && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Unit
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {unitLabel}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Regular Price
                </dt>
                <dd className="mt-0.5 font-semibold text-gray-900">
                  {formatBDT(regularPrice)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Discounted Price
                </dt>
                <dd className="mt-0.5 font-semibold text-gray-900">
                  {formatBDT(effectivePrice)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Availability
                </dt>
                <dd
                  className={`mt-0.5 font-semibold ${
                    inStock ? "text-green-700" : "text-red-600"
                  }`}
                >
                  {availabilityLabel}
                </dd>
              </div>
              {typeof product.stock === "number" && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Stock
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {product.stock > 0
                      ? `${product.stock} available`
                      : "Out of stock"}
                  </dd>
                </div>
              )}
              {product.storeName && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Store
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {product.storeName}
                  </dd>
                </div>
              )}
              {product.brand && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Brand
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {product.brand}
                  </dd>
                </div>
              )}
              {product.sku && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    SKU
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {product.sku}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-8 grid gap-3 border-t border-green-100 pt-6 text-sm text-gray-600 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Truck
                  className="h-4 w-4 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                Fast Delivery
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                100% Secure Checkout
              </div>
              <div className="flex items-center gap-2">
                <Store
                  className="h-4 w-4 shrink-0 text-green-600"
                  aria-hidden="true"
                />
                {product.storeName
                  ? `Sold by ${product.storeName}`
                  : "GreenBasket Store"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
