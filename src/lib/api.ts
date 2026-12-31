import { createTimeoutSignal } from "@/lib/fetch-timeout";

export interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string;
  code?: string;
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
}

const REQUEST_TIMEOUT_MS = 20000;

/**
 * Calls the authenticated dashboard API through the same-origin proxy.
 * `path` is relative to `/api/backend` (e.g. "/dashboard/admin/stats").
 */
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const hasBody = options.body !== undefined;

  const timeout = createTimeoutSignal(REQUEST_TIMEOUT_MS, options.signal);

  let response: Response;
  try {
    response = await fetch(`/api/backend${normalizedPath}`, {
      method: options.method ?? "GET",
      headers: hasBody ? { "Content-Type": "application/json" } : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      credentials: "same-origin",
      signal: timeout.signal,
    });
  } catch (error) {
    if (options.signal?.aborted) {
      throw error;
    }
    if (timeout.didTimeout()) {
      throw new ApiError(
        "The request timed out. Please check your connection and try again.",
        0,
      );
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      "Network error. Please check your connection and try again.",
      0,
    );
  } finally {
    timeout.cleanup();
  }

  const text = await response.text();
  let payload: ApiEnvelope<T> | null = null;
  try {
    payload = text ? (JSON.parse(text) as ApiEnvelope<T>) : null;
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message?.trim() ||
        `Request failed (status ${response.status}).`,
      response.status,
      payload?.code,
    );
  }

  return payload?.data as T;
}
