"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import CartView, { CartPageSkeleton } from "@/components/shop/CartView";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/roles";

const CartPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const role = (user as { role?: string | null } | undefined)?.role;

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in?callbackUrl=%2Fcart");
      return;
    }

    if (role !== "normal-user") {
      router.replace(
        role === "admin" || role === "store-manager"
          ? dashboardPathForRole(role)
          : "/",
      );
    }
  }, [isPending, user, role, router]);

  if (isPending || !user || role !== "normal-user") {
    return <CartPageSkeleton />;
  }

  return <CartView />;
};

export default CartPage;
