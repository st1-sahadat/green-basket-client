import type { IProduct } from "@/lib/type";

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

// Fetches one product by its id. Safe to call from Server Components.
// Returns null when the product does not exist.
export async function getProductById(id: string, token?: string): Promise<IProduct | null> {
    const productId = id?.trim();
    if (!productId) {
        return null;
    }

    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URI;
    if (!baseUrl) {
        throw new Error("Product API URL is not configured.");
    }

    const headers: Record<string, string> = {
        accept: "application/json",
    };
    if (token) {
        headers.authorization = `Bearer ${token}`;
    }

    const res = await fetch(
        `${baseUrl}/api/v1/products/${encodeURIComponent(productId)}`,
        {
            cache: "no-store",
            headers,
        }
    );

    if (res.status === 404) {
        return null;
    }

    if (!res.ok) {
        let message = `Could not load the product (status ${res.status}).`;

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

        // Treat invalid ids and missing products as "not found".
        if (
            res.status === 400 ||
            res.status === 422 ||
            /not found|Cast to ObjectId/i.test(message)
        ) {
            return null;
        }

        throw new Error(message);
    }

    const body: unknown = await res.json();
    const bodyRecord = isRecord(body) ? body : null;
    const candidate =
        bodyRecord && "data" in bodyRecord ? bodyRecord.data : bodyRecord;
    const product =
        isRecord(candidate) && isRecord(candidate.product)
            ? candidate.product
            : candidate;

    return isRecord(product) ? (product as unknown as IProduct) : null;
}
