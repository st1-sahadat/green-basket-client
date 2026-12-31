"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardAuthSkeleton } from "@/components/dashboard/DashboardStates";
import { authClient } from "@/lib/auth-client";
import {
  dashboardPathForRole,
  normalizeRole,
  type DashboardRole,
} from "@/lib/roles";

const isDashboardIndex = (pathname: string) =>
  pathname === "/dashboard" || pathname === "/dashboard/";

const requiredRoleForPath = (pathname: string): DashboardRole | null => {
  if (pathname === "/dashboard/chat" || pathname.startsWith("/dashboard/chat/")) {
    return null;
  }
  if (
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/")
  ) {
    return "admin";
  }
  if (
    pathname === "/dashboard/manager" ||
    pathname.startsWith("/dashboard/manager/")
  ) {
    return "store-manager";
  }
  if (
    pathname === "/dashboard/customer" ||
    pathname.startsWith("/dashboard/customer/")
  ) {
    return "customer";
  }
  return null;
};

const DashboardLayout = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const rawRole = (user as { role?: string | null } | undefined)?.role ?? "";
  const role = normalizeRole(rawRole);
  const indexRoute = isDashboardIndex(pathname);
  const requiredRole = requiredRoleForPath(pathname);

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const callbackUrl = indexRoute ? "/dashboard" : pathname;
      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`,
      );
      return;
    }

    if (indexRoute) {
      router.replace(dashboardPathForRole(rawRole));
      return;
    }

    if (requiredRole && role !== requiredRole) {
      router.replace(dashboardPathForRole(rawRole));
    }
  }, [
    isPending,
    user,
    rawRole,
    role,
    indexRoute,
    requiredRole,
    pathname,
    router,
  ]);

  const canRender =
    !isPending &&
    Boolean(user) &&
    !indexRoute &&
    (!requiredRole || role === requiredRole);

  if (!canRender || !user) {
    return <DashboardAuthSkeleton />;
  }

  return (
    <DashboardShell
      user={{
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        role: rawRole,
      }}
    >
      {children}
    </DashboardShell>
  );
};

export default DashboardLayout;
