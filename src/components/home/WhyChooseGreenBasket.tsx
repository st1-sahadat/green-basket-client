"use client";

import { motion } from "motion/react";
import {
  BadgeDollarSign,
  Leaf,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Reveal from "./Reveal";

const features = [
  {
    title: "Fresh and Quality Products",
    description:
      "Handpicked produce and trusted brands, checked for quality every day.",
    icon: Leaf,
  },
  {
    title: "Affordable Prices",
    description:
      "Honest prices and regular discounts that make healthy living easier.",
    icon: BadgeDollarSign,
  },
  {
    title: "Fast Home Delivery",
    description:
      "Fresh groceries delivered to your doorstep quickly and safely.",
    icon: Truck,
  },
  {
    title: "Secure Payment System",
    description:
      "Shop with confidence using safe, encrypted payment options.",
    icon: ShieldCheck,
  },
];

const WhyChooseGreenBasket = () => {
  return (
    <section
      className="bg-white py-14 sm:py-20"
      aria-labelledby="why-choose-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
            The GreenBasket difference
          </span>
          <h2
            id="why-choose-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
          >
            Why Choose GreenBasket
          </h2>
          <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
            Everything we do is focused on making fresh, quality groceries
            simple and reliable for your family.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ title, description, icon: Icon }, index) => (
            <Reveal
              key={title}
              delay={Math.min(index * 0.08, 0.3)}
              className="h-full"
            >
              <motion.div
                whileHover={{ scale: 1.03, y: -4 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="flex h-full flex-col rounded-2xl border border-green-100 bg-green-50/40 p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-600 text-white shadow-sm">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-gray-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  {description}
                </p>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseGreenBasket;
