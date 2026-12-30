import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CartView from "@/components/shop/CartView";
import { auth } from "@/lib/auth";
import { dashboardPathForRole } from "@/lib/roles";

const CartPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=/cart");
  }

  const role = (session.user as { role?: string | null }).role;

  if (role !== "normal-user") {
    redirect(
      role === "admin" || role === "store-manager"
        ? dashboardPathForRole(role)
        : "/",
    );
  }

  return <CartView />;
};

export default CartPage;
