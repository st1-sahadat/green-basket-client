"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    badge: "Fresh & Organic",
    title: "Fresh Fruits, Delivered to Your Door",
    description:
      "Sweet, ripe, and handpicked fruits for your family — fresh every day at the best price.",
    image:
      "https://images.unsplash.com/photo-1553279768-865429fa0078?w=1600&q=80",
    href: "/shop?category=Fruits",
  },
  {
    badge: "Daily Essentials",
    title: "Your Daily Monohori, One Click Away",
    description:
      "Rice, oil, dal, and all your everyday grocery needs — quality products, honest prices.",
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=1600&q=80",
    href: "/shop?category=Monohori",
  },
  {
    badge: "Best Deals",
    title: "Healthy Living Starts with GreenBasket",
    description:
      "Fresh groceries and everyday essentials with special discounts, delivered with care.",
    image:
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=1600&q=80",
    href: "/shop",
  },
];

const Banner = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(
      () => setActive((prev) => (prev + 1) % slides.length),
      5000,
    );
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () =>
    setActive((prev) => (prev - 1 + slides.length) % slides.length);
  const next = () => setActive((prev) => (prev + 1) % slides.length);

  return (
    <section
      className="container mx-auto relative h-130 w-full overflow-hidden md:h-150"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, index) => (
        <div
          key={slide.title}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            index === active ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <Image
            src={slide.image}
            alt={slide.title}
            fill
            priority={index === 0}
            className={`object-cover transition-transform duration-5000 ease-out ${
              index === active ? "scale-105" : "scale-100"
            }`}
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/70 via-black/40 to-transparent" />

          <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
            <div
              className={`max-w-2xl transition-all delay-200 duration-700 ${
                index === active
                  ? "translate-y-0 opacity-100"
                  : "translate-y-8 opacity-0"
              }`}
            >
              <span className="inline-block rounded-full bg-green-600 px-4 py-1 text-sm font-medium text-white">
                {slide.badge}
              </span>
              <h1 className="mt-5 text-4xl font-bold leading-tight text-white sm:text-5xl md:text-6xl">
                {slide.title}
              </h1>
              <p className="mt-4 max-w-xl text-base text-gray-100 sm:text-lg">
                {slide.description}
              </p>
              <Link
                href={slide.href}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-green-600 px-7 py-3 font-semibold text-white transition hover:bg-green-700"
              >
                Shop Now <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      ))}

      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/20 p-2 text-white backdrop-blur transition hover:bg-green-600 md:block"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-white/20 p-2 text-white backdrop-blur transition hover:bg-green-600 md:block"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            onClick={() => setActive(index)}
            aria-label={`Go to slide ${index + 1}`}
            className={`h-2.5 rounded-full transition-all duration-500 ${
              index === active ? "w-10 bg-green-500" : "w-2.5 bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export default Banner;