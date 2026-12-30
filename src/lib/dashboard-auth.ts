import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import {
  dashboardPathForRole,
  normalizeRole,
  type DashboardRole,
} from "./roles";

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: DashboardRole;
  rawRole: string;
}

/** Reads the Better Auth session on the server and normalizes the role. */
export async function getDashboardSession(): Promise<DashboardUser | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) return null;

  const rawRole =
    (session.user as { role?: string | null }).role ?? "normal-user";

  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email,
    image: session.user.image ?? null,
    role: normalizeRole(rawRole),
    rawRole,
  };
}

/**
 * Dashboard page guard:
 *  - no session -> /sign-in with a safe callbackUrl
 *  - wrong role  -> that user's own dashboard
 */
export async function requireDashboardRole(
  role: DashboardRole,
  callbackUrl: string,
): Promise<DashboardUser> {
  const user = await getDashboardSession();

  if (!user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (user.role !== role) {
    redirect(dashboardPathForRole(user.role));
  }

  return user;
}

export interface SidebarUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string | null;
}

export const toSidebarUser = (user: DashboardUser): SidebarUser => ({
  name: user.name,
  email: user.email,
  image: user.image,
  role: user.role,
});
