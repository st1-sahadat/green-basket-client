"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Search, ShoppingCart, Truck } from "lucide-react";
import Reveal from "./Reveal";

const steps = [
  {
    number: "01",
    title: "Browse Products",
    description:
      "Explore fresh fruits, quality cosmetics, and daily monohori essentials in our shop.",
    icon: Search,
  },
  {
    number: "02",
    title: "Add to Cart",
    description:
      "Pick your favorites and add them to your basket with a single click.",
    icon: ShoppingCart,
  },
  {
    number: "03",
    title: "Fast Home Delivery",
    description:
      "Sit back and relax — fresh groceries arrive at your door quickly and safely.",
    icon: Truck,
  },
];

const HowItWorks = () => {
  return (
    <section
      className="bg-white py-14 pb-20 sm:py-20"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
            Simple and convenient
          </span>
          <h2
            id="how-it-works-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          >
            How It Works
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
            From browsing to doorstep delivery, getting fresh groceries takes
            just three easy steps.
          </p>
        </Reveal>

        <div className="relative mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map(({ number, title, description, icon: Icon }, index) => (
            <Reveal
              key={title}
              delay={Math.min(index * 0.1, 0.3)}
              className="h-full"
            >
              <motion.div
                whileHover={{ scale: 1.02, y: -4 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="relative flex h-full flex-col items-center rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="absolute right-5 top-5 text-xs font-bold tracking-widest text-green-200">
                  {number}
                </span>
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600 ring-4 ring-green-50/70">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-gray-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {description}
                </p>
              </motion.div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 flex justify-center">
          <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
            <Link
              href="/shop"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-green-600 px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              Start Shopping
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
};

export default HowItWorks;
