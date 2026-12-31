import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const SERVER_URI = (
  process.env.NEXT_PUBLIC_SERVER_URI ?? "http://localhost:5000"
).replace(/\/+$/, "");

const GET_TOKEN_TIMEOUT_MS = 8000;
const UPSTREAM_TIMEOUT_MS = 25000;

const withTimeout = <T>(promise: Promise<T>, timeoutMs: number): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`Timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });

/**
 * Endpoints that never need a Better Auth JWT. Skipping the token exchange
 * keeps public browsing fast and avoids touching the database for every
 * product list/detail request.
 */
const isPublicRequest = (method: string, path: string[]): boolean => {
  const [resource, action] = path;

  if (method === "GET" && (resource === "products" || resource === "branches")) {
    return true;
  }

  if (method === "POST" && resource === "chat") {
    return true;
  }

  if (
    method === "POST" &&
    resource === "payments" &&
    action !== undefined &&
    ["success", "failure", "cancel", "ipn"].includes(action)
  ) {
    return true;
  }

  return false;
};

/**
 * Same-origin proxy to the Express API. It forwards the Better Auth cookie
 * and, when the browser has a valid session, exchanges it for a short-lived
 * JWT that is sent to Express as `Authorization: Bearer <token>`.
 */
async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const target = `${SERVER_URI}/api/v1/${path
    .map((segment) => encodeURIComponent(segment))
    .join("/")}${request.nextUrl.search}`;

  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);

  let authorization = request.headers.get("authorization");
  const hasSessionCookie = Boolean(cookie && /better-auth/i.test(cookie));

  if (
    !authorization &&
    hasSessionCookie &&
    !isPublicRequest(request.method, path)
  ) {
    try {
      const jwt = await withTimeout(
        auth.api.getToken({ headers: request.headers }),
        GET_TOKEN_TIMEOUT_MS,
      );
      if (jwt?.token) {
        authorization = `Bearer ${jwt.token}`;
      }
    } catch (error) {
      // Guests / stale cookies: let the Express API decide. Protected routes
      // still reject unauthenticated requests.
      console.warn(
        "Backend proxy could not create a JWT:",
        error instanceof Error ? error.message : error,
      );
    }
  }
  if (authorization) headers.set("authorization", authorization);

  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  headers.set("accept", "application/json");

  const init: RequestInit = {
    method: request.method,
    headers,
    cache: "no-store",
  };

  if (!["GET", "HEAD"].includes(request.method)) {
    const body = await request.arrayBuffer();
    if (body.byteLength > 0) init.body = body;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(target, {
      ...init,
      signal: controller.signal,
    });
    const responseBody = await upstream.arrayBuffer();
    return new Response(responseBody, {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    const timedOut = controller.signal.aborted;
    console.error("Backend proxy request failed:", error);
    return Response.json(
      {
        success: false,
        message: timedOut
          ? "The GreenBasket server took too long to respond. Please try again."
          : "Could not reach the GreenBasket server. Please make sure the API server is running and try again.",
      },
      { status: timedOut ? 504 : 502 },
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PATCH,
  proxy as PUT,
  proxy as DELETE,
};
