"use client";

import { useCallback, useEffect, useState } from "react";
import type { IProduct } from "@/lib/type";
import { createTimeoutSignal } from "@/lib/fetch-timeout";

const REQUEST_TIMEOUT_MS = 20000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const extractProduct = (body: unknown): IProduct | null => {
  const bodyRecord = isRecord(body) ? body : null;
  const candidate =
    bodyRecord && "data" in bodyRecord ? bodyRecord.data : bodyRecord;
  const product =
    isRecord(candidate) && isRecord(candidate.product)
      ? candidate.product
      : candidate;

  return isRecord(product) ? (product as unknown as IProduct) : null;
};

export function useProductById(productId: string) {
  const [product, setProduct] = useState<IProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const loadProduct = useCallback(
    async (id: string, parentSignal?: AbortSignal) => {
      const trimmedId = id?.trim() ?? "";
      if (!trimmedId) {
        setProduct(null);
        setNotFound(true);
        setLoading(false);
        setError("");
        return;
      }

      setLoading(true);
      setError("");
      setNotFound(false);
      const timeout = createTimeoutSignal(REQUEST_TIMEOUT_MS, parentSignal);

      try {
        const response = await fetch(
          `/api/backend/products/${encodeURIComponent(trimmedId)}`,
          {
            cache: "no-store",
            credentials: "same-origin",
            signal: timeout.signal,
          },
        );

        const body: unknown = await response.json().catch(() => null);
        const message =
          isRecord(body) && typeof body.message === "string"
            ? body.message
            : "";

        if (
          response.status === 400 ||
          response.status === 404 ||
          response.status === 422 ||
          /not found|Cast to ObjectId/i.test(message)
        ) {
          setProduct(null);
          setNotFound(true);
          return;
        }

        if (!response.ok) {
          throw new Error(
            message.trim() ||
              `Could not load the product (status ${response.status}).`,
          );
        }

        const parsed = extractProduct(body);
        if (!parsed) {
          setProduct(null);
          setNotFound(true);
          return;
        }

        setProduct(parsed);
      } catch (err) {
        if (parentSignal?.aborted) return;
        if (timeout.didTimeout()) {
          setError(
            "Loading this product is taking too long. Please check your connection and try again.",
          );
          return;
        }
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading this product.",
        );
      } finally {
        timeout.cleanup();
        if (!parentSignal?.aborted) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => {
      void loadProduct(productId, controller.signal);
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [loadProduct, productId]);

  const refetch = useCallback(() => {
    void loadProduct(productId);
  }, [loadProduct, productId]);

  return { product, loading, error, notFound, refetch };
}
