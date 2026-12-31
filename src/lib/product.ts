import type { IProduct } from "@/lib/type";

export const hasProductDiscount = (
  product: Pick<IProduct, "discountPercent">,
): boolean => Number(product.discountPercent) > 0;

/**
 * The price a customer actually pays. Uses the stored discountPrice when it is
 * valid, otherwise derives it from discountPercent.
 */
export const getEffectivePrice = (
  product: Pick<IProduct, "price" | "discountPercent" | "discountPrice">,
): number => {
  const price = Number(product.price);
  if (!Number.isFinite(price)) return 0;

  const discountPercent = Number(product.discountPercent);
  if (!Number.isFinite(discountPercent) || discountPercent <= 0) return price;

  const apiDiscountPrice = Number(product.discountPrice);
  if (Number.isFinite(apiDiscountPrice) && apiDiscountPrice > 0) {
    return apiDiscountPrice;
  }

  return price - (price * discountPercent) / 100;
};

export const formatBDT = (value: number | string | null | undefined): string => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "৳0";

  const formatted = numeric.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return `৳${formatted}`;
};

export const isProductInStock = (
  product: Pick<IProduct, "inStock" | "stock" | "availability">,
): boolean => {
  if (typeof product.inStock === "boolean" && !product.inStock) return false;
  if (typeof product.stock === "number" && product.stock <= 0) return false;
  if ((product.availability ?? "").trim().toLowerCase() === "out of stock") {
    return false;
  }
  return true;
};

export const getUnitLabel = (
  product: Pick<IProduct, "unit" | "unitValue">,
): string => {
  return [product.unitValue, product.unit]
    .filter((part) => part !== undefined && part !== null && part !== "")
    .join(" ");
};

// Product details are always opened by the product id.
export const getProductHref = (product: Pick<IProduct, "_id">): string =>
  `/products/${encodeURIComponent(product._id)}`;

/**
 * Approximate upload time in milliseconds. Prefers an explicit createdAt and
 * falls back to the timestamp embedded in a MongoDB ObjectId, so products
 * without timestamps still sort newest-first.
 */
export const getProductCreatedTime = (
  product: Pick<IProduct, "_id" | "createdAt">,
): number => {
  if (product.createdAt) {
    const parsed = Date.parse(product.createdAt);
    if (Number.isFinite(parsed)) return parsed;
  }

  const id = typeof product._id === "string" ? product._id : "";
  if (/^[a-fA-F0-9]{24}$/.test(id)) {
    return parseInt(id.slice(0, 8), 16) * 1000;
  }

  return 0;
};

export const sortProductsNewestFirst = <
  T extends Pick<IProduct, "_id" | "createdAt">,
>(
  products: T[],
): T[] =>
  [...products].sort(
    (a, b) => getProductCreatedTime(b) - getProductCreatedTime(a),
  );
