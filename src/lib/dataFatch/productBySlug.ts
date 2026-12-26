import type { IProduct } from "@/lib/type";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const extractProducts = (body: unknown): IProduct[] => {
  if (Array.isArray(body)) {
    return body.filter(isRecord) as unknown as IProduct[];
  }

  if (isRecord(body)) {
    if (Array.isArray(body.data)) {
      return body.data.filter(isRecord) as unknown as IProduct[];
    }
    if (isRecord(body.data) && Array.isArray(body.data.products)) {
      return body.data.products.filter(isRecord) as unknown as IProduct[];
    }
    if (Array.isArray(body.products)) {
      return body.products.filter(isRecord) as unknown as IProduct[];
    }
  }

  return [];
};

// Fetches the product list on the server and finds the product whose slug
// (or id) matches. Safe to call from Server Components.
export async function getProductBySlug(
  slug: string,
): Promise<IProduct | null> {
  const rawSlug = slug?.trim();
  if (!rawSlug) return null;

  let decodedSlug = rawSlug;
  try {
    decodedSlug = decodeURIComponent(rawSlug);
  } catch {
    // Keep the raw value when it is not valid percent-encoding.
  }
  const target = decodedSlug.trim().toLowerCase();
  if (!target) return null;

  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URI;
  if (!baseUrl) {
    throw new Error("Product API URL is not configured.");
  }

  const res = await fetch(`${baseUrl}/api/v1/products`, {
    cache: "no-store",
  });

  if (res.status === 404) return null;

  if (!res.ok) {
    let message = `Could not load products (status ${res.status}).`;
    try {
      const errorBody: unknown = await res.json();
      if (
        isRecord(errorBody) &&
        typeof errorBody.message === "string" &&
        errorBody.message.trim()
      ) {
        message = errorBody.message;
      }
    } catch {
      // The error response had no JSON body.
    }
    throw new Error(message);
  }

  const body: unknown = await res.json();
  const products = extractProducts(body);

  const product =
    products.find(
      (item) => (item.slug ?? "").trim().toLowerCase() === target,
    ) ??
    products.find((item) => String(item._id ?? "").toLowerCase() === target);

  return product ?? null;
}
