"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Package, Tag } from "lucide-react";
import {
  ProductEmpty,
  ProductError,
  ProductGridSkeleton,
} from "@/components/shop/ProductStates";
import Reveal from "./Reveal";
import {
  formatBDT,
  getEffectivePrice,
  getProductHref,
  hasProductDiscount,
} from "@/lib/product";
import type { IProduct } from "@/lib/type";

interface SpecialOffersProps {
  products: IProduct[];
  loading: boolean;
  error: string;
}

const SpecialOffers = ({ products, loading, error }: SpecialOffersProps) => {
  const discountedProducts = products.filter(hasProductDiscount);

  return (
    <section
      className="border-y border-green-100 bg-green-50/60 py-14 sm:py-20"
      aria-labelledby="special-offers-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
            Save more today
          </span>
          <h2
            id="special-offers-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          >
            Special Offers
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
            Grab these discounted favorites before the deals run out.
          </p>
        </Reveal>

        <div className="mt-10">
          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : error ? (
            <ProductError message={error} />
          ) : discountedProducts.length === 0 ? (
            <ProductEmpty
              title="No special offers right now"
              message="Check back soon for fresh discounts on your favorite groceries."
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {discountedProducts.map((product, index) => {
                const href = getProductHref(product);
                const discountPercent = Number(product.discountPercent) || 0;
                const effectivePrice = getEffectivePrice(product);
                const originalPrice = Number(product.price) || 0;

                return (
                  <Reveal
                    key={product._id}
                    delay={Math.min(index * 0.05, 0.25)}
                    className="h-full"
                  >
                    <motion.article
                      whileHover={{ scale: 1.02, y: -4 }}
                      transition={{ type: "spring", stiffness: 260, damping: 22 }}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-shadow hover:shadow-lg"
                    >
                      <Link
                        href={href}
                        aria-label={`Shop ${product.name}`}
                        className="relative block overflow-hidden bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-600"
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
                        <span
                          className="absolute left-3 top-3 rounded-full bg-green-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm"
                          aria-label={`${discountPercent}% discount`}
                        >
                          {discountPercent}% OFF
                        </span>
                      </Link>

                      <div className="flex flex-1 flex-col p-4">
                        <span className="inline-flex w-fit items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          {product.category || "Grocery"}
                        </span>
                        <h3 className="mt-2 line-clamp-2 text-base font-bold text-gray-900">
                          <Link
                            href={href}
                            className="transition-colors hover:text-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40"
                          >
                            {product.name}
                          </Link>
                        </h3>
                        <p className="mt-1 truncate text-xs text-gray-500">
                          {product.storeName}
                        </p>

                        <div className="mt-3 flex flex-wrap items-baseline gap-2">
                          <span className="text-xl font-bold text-green-700">
                            {formatBDT(effectivePrice)}
                          </span>
                          {originalPrice > effectivePrice && (
                            <span className="text-sm text-gray-400 line-through">
                              {formatBDT(originalPrice)}
                            </span>
                          )}
                        </div>

                        <div className="mt-auto pt-5">
                          <motion.div
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                          >
                            <Link
                              href={href}
                              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                            >
                              Shop Now
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </motion.div>
                        </div>
                      </div>
                    </motion.article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default SpecialOffers;
