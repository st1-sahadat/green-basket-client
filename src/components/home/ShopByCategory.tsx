"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Apple, ArrowRight, Sparkles, Wheat } from "lucide-react";
import Reveal from "./Reveal";

const categories = [
  {
    name: "Fruits",
    description: "Sweet, ripe, and handpicked fruits for your family.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?w=900&q=80",
    icon: Apple,
  },
  {
    name: "Cosmetics",
    description: "Quality personal care and beauty essentials you can trust.",
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=80",
    icon: Sparkles,
  },
  {
    name: "Monohori",
    description: "Everyday groceries, pantry staples, and household needs.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=900&q=80",
    icon: Wheat,
  },
];

const ShopByCategory = () => {
  return (
    <section
      className="border-y border-green-100 bg-green-50/50 py-14 sm:py-20"
      aria-labelledby="shop-by-category-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
            Find what you need
          </span>
          <h2
            id="shop-by-category-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          >
            Shop by Category
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
            Browse our most-loved departments and stock up on everyday
            essentials.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {categories.map(({ name, description, image, icon: Icon }, index) => (
            <Reveal
              key={name}
              delay={Math.min(index * 0.08, 0.25)}
              className="h-full"
            >
              <motion.div
                whileHover={{ scale: 1.02, y: -4 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="h-full"
              >
                <Link
                  href={`/shop?category=${encodeURIComponent(name)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                >
                  <div className="relative overflow-hidden bg-green-50">
                    <Image
                      src={image}
                      alt={name}
                      width={900}
                      height={560}
                      unoptimized
                      className="aspect-16/10 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-600 text-white shadow-md">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-bold text-gray-900">
                      {name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-gray-600">
                      {description}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-green-600 transition-colors group-hover:text-green-700">
                      Explore {name}
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ShopByCategory;
