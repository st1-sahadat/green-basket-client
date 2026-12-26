"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CircleCheck, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { isProductInStock } from "@/lib/product";
import type { IProduct } from "@/lib/type";

interface AddToCartButtonProps {
  product: IProduct;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = {
  sm: "h-9 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-sm",
};

const AddToCartButton = ({
  product,
  size = "md",
  className = "",
}: AddToCartButtonProps) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inStock = isProductInStock(product);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!inStock) return;

    addToCart(product);
    setAdded(true);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setAdded(false), 1400);
  };

  const label = !inStock
    ? "Out of Stock"
    : added
      ? "Added to Cart"
      : "Add to Cart";

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={!inStock}
      whileHover={inStock ? { scale: 1.02 } : undefined}
      whileTap={inStock ? { scale: 0.98 } : undefined}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 ${
        inStock
          ? "bg-green-600 text-white hover:bg-green-700"
          : "bg-gray-200 text-gray-500"
      } ${sizeClasses[size]} ${className}`}
    >
      {added && inStock ? (
        <CircleCheck className="h-4 w-4" aria-hidden="true" />
      ) : (
        <ShoppingCart className="h-4 w-4" aria-hidden="true" />
      )}
      <span className="whitespace-nowrap">{label}</span>
    </motion.button>
  );
};

export default AddToCartButton;
