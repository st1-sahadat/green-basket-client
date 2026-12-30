import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const SERVER_URI = (
  process.env.NEXT_PUBLIC_SERVER_URI ?? "http://localhost:5000"
).replace(/\/+$/, "");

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
  if (!authorization) {
    try {
      const jwt = await auth.api.getToken({ headers: request.headers });
      if (jwt?.token) {
        authorization = `Bearer ${jwt.token}`;
      }
    } catch {
      // Guests have no session/JWT; public endpoints still work.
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

  try {
    const upstream = await fetch(target, init);
    const responseBody = await upstream.arrayBuffer();
    return new Response(responseBody, {
      status: upstream.status,
      headers: {
        "content-type":
          upstream.headers.get("content-type") ?? "application/json",
      },
    });
  } catch (error) {
    console.error("Backend proxy request failed:", error);
    return Response.json(
      {
        success: false,
        message:
          "Could not reach the GreenBasket server. Please make sure the API server is running and try again.",
      },
      { status: 502 },
    );
  }
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PATCH,
  proxy as PUT,
  proxy as DELETE,
};
