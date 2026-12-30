/**
 * Flattened cart summary derived from a booking's `items[]` (never stored).
 * `items[]` remains the source of truth.
 */
export interface CartSummary {
  userId: string;
  productId1: string | null;
  productId1Quantity: number;
  productId2: string | null;
  productId2Quantity: number;
  productId3: string | null;
  productId3Quantity: number;
  productId4: string | null;
  productId4Quantity: number;
  allQuantity: number;
}

export interface CartItem {
  productId: string;
  name?: string;
  image?: string;
  slug?: string;
  storeName?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface CartPayload {
  bookingId: string | null;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  currency: string;
  summary: CartSummary;
}

export type CartSummarySource = {
  userId: string;
  items?: Array<Pick<CartItem, "productId" | "quantity">> | null;
};

/**
 * Maps the first four `items[]` entries to productId1..4 and sums the quantity
 * of EVERY item (not only the first four) into `allQuantity`.
 * Missing slots are `null` / `0`.
 */
export const toCartSummary = (booking: CartSummarySource): CartSummary => {
  const items = Array.isArray(booking.items) ? booking.items : [];

  const readSlot = (index: number) => {
    const item = items[index];
    if (!item) return { productId: null, productIdQuantity: 0 };

    const productId =
      typeof item.productId === "string" && item.productId.trim()
        ? item.productId
        : null;
    const quantity = Number(item.quantity);
    return {
      productId,
      productIdQuantity: Number.isFinite(quantity) ? quantity : 0,
    };
  };

  const slot1 = readSlot(0);
  const slot2 = readSlot(1);
  const slot3 = readSlot(2);
  const slot4 = readSlot(3);

  const allQuantity = items.reduce((sum, item) => {
    const quantity = Number(item.quantity);
    return sum + (Number.isFinite(quantity) ? quantity : 0);
  }, 0);

  return {
    userId: booking.userId,
    productId1: slot1.productId,
    productId1Quantity: slot1.productIdQuantity,
    productId2: slot2.productId,
    productId2Quantity: slot2.productIdQuantity,
    productId3: slot3.productId,
    productId3Quantity: slot3.productIdQuantity,
    productId4: slot4.productId,
    productId4Quantity: slot4.productIdQuantity,
    allQuantity,
  };
};
