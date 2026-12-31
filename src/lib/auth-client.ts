import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth";

/**
 * Better Auth client.
 *
 * No explicit `baseURL` is configured: the client defaults to the same-origin
 * `/api/auth` route, so cookies and OAuth callbacks work on any deployment
 * domain (local, preview, production) without depending on a server-only env
 * variable like `CLIENT_URL` being exposed to the browser.
 *
 * A request timeout keeps sign-in / sign-up forms from spinning forever if a
 * request stalls on a cold serverless function.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
  fetchOptions: {
    timeout: 20000,
  },
});
