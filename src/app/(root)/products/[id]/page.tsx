import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  Package,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getProductById } from "@/lib/dataFatch/productById";

const formatPrice = (value: number, currency: string) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "-";

  const formatted = numeric.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });

  return currency === "BDT" ? `৳${formatted}` : `${currency} ${formatted}`;
};

const DetailsPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const currency = product.currency?.trim() || "BDT";
  const price = Number(product.price);
  const discountPercent = Number(product.discountPercent) || 0;
  const computedDiscountPrice =
    discountPercent > 0 ? price - (price * discountPercent) / 100 : price;
  const apiDiscountPrice = Number(product.discountPrice);
  const discountPrice =
    discountPercent > 0 && Number.isFinite(apiDiscountPrice) && apiDiscountPrice > 0
      ? apiDiscountPrice
      : computedDiscountPrice;
  const hasDiscount = discountPercent > 0 && discountPrice < price;
  const savings = hasDiscount ? price - discountPrice : 0;

  const inStock =
    typeof product.inStock === "boolean"
      ? product.inStock
      : (product.availability ?? "").trim().toLowerCase() === "in stock";
  const availabilityLabel =
    product.availability?.trim() || (inStock ? "In Stock" : "Out of Stock");

  const ratingValue = Number(product.rating);
  const hasRating = Number.isFinite(ratingValue) && ratingValue > 0;
  const unitLabel = [product.unitValue, product.unit]
    .filter((part) => part !== undefined && part !== null && part !== "")
    .join(" ");
  const tags = Array.isArray(product.tags) ? product.tags : [];

  return (
    <main className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* Breadcrumb */}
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
          <div className="relative overflow-hidden rounded-2xl border border-green-100 bg-green-50/50">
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
              <span className="absolute left-4 top-4 rounded-full bg-green-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                {discountPercent}% OFF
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

            {product.brand && (
              <p className="mt-2 text-sm text-gray-500">
                Brand:{" "}
                <span className="font-medium text-gray-700">
                  {product.brand}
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
              <span className="text-3xl font-bold text-green-700">
                {formatPrice(discountPrice, currency)}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-lg text-gray-400 line-through">
                    {formatPrice(price, currency)}
                  </span>
                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
                    Save {formatPrice(savings, currency)}
                  </span>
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

            <dl className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl border border-green-100 bg-green-50/40 p-5 text-sm sm:grid-cols-2">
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
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                  Availability
                </dt>
                <dd className="mt-0.5 font-semibold text-gray-900">
                  {availabilityLabel}
                </dd>
              </div>
              {typeof product.stock === "number" && (
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-gray-500">
                    Stock
                  </dt>
                  <dd className="mt-0.5 font-semibold text-gray-900">
                    {product.stock} available
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-8">
              <Link
                href="/shop"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Shop
              </Link>
            </div>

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
    </main>
  );
};

export default DetailsPage;
