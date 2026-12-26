"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Package, Store, Tag } from "lucide-react";
import AddToCartButton from "@/components/shop/AddToCartButton";
import {
  formatBDT,
  getEffectivePrice,
  getProductHref,
  getUnitLabel,
  hasProductDiscount,
  isProductInStock,
} from "@/lib/product";
import type { IProduct } from "@/lib/type";

interface ProductCardProps {
  product: IProduct;
  className?: string;
}

const ProductCard = ({ product, className = "" }: ProductCardProps) => {
  const href = getProductHref(product);
  const discountPercent = Number(product.discountPercent) || 0;
  const hasDiscount = hasProductDiscount(product);
  const effectivePrice = getEffectivePrice(product);
  const inStock = isProductInStock(product);
  const unit = getUnitLabel(product);

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-shadow hover:shadow-lg ${className}`}
    >
      <Link
        href={href}
        aria-label={`View details for ${product.name}`}
        className="relative block overflow-hidden bg-green-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-600"
      >
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            width={600}
            height={450}
            unoptimized
            className="aspect-4/3 w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex aspect-4/3 w-full items-center justify-center text-green-600">
            <Package className="h-12 w-12" aria-hidden="true" />
          </div>
        )}

        {hasDiscount && (
          <span
            className="absolute left-3 top-3 rounded-full bg-green-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm"
            aria-label={`${discountPercent}% discount`}
          >
            {discountPercent}% OFF
          </span>
        )}

        {!inStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-semibold text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">
            <Tag className="h-3 w-3" aria-hidden="true" />
            {product.category || "Grocery"}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
              inStock ? "text-green-700" : "text-red-600"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                inStock ? "bg-green-500" : "bg-red-500"
              }`}
              aria-hidden="true"
            />
            {product.availability || (inStock ? "In Stock" : "Out of Stock")}
          </span>
        </div>

        <Link
          href={href}
          className="mt-2.5 line-clamp-2 text-base font-bold text-gray-900 transition-colors hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40"
        >
          {product.name}
        </Link>

        {product.storeName && (
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500">
            <Store className="h-3.5 w-3.5 shrink-0 text-green-600" aria-hidden="true" />
            <span className="truncate">{product.storeName}</span>
          </p>
        )}

        {unit && (
          <p className="mt-1 text-xs text-gray-500">
            Unit: <span className="font-medium text-gray-700">{unit}</span>
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-bold text-green-700">
              {formatBDT(effectivePrice)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">
                {formatBDT(product.price)}
              </span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <AddToCartButton product={product} size="sm" className="flex-1" />
            <Link
              href={href}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-green-600 px-3 text-xs font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
