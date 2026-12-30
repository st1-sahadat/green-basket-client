import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "./lib/auth";

// Protect account-only pages. The Express API independently verifies every
// protected request, so this is only a UX redirect for missing sessions.
export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    const callbackUrl = `${request.nextUrl.pathname}${request.nextUrl.search}`;
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("callbackUrl", callbackUrl);
    return NextResponse.redirect(signInUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cart", "/products/:path*", "/checkout", "/payment/success"],
};
