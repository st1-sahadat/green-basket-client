import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CartView from "@/components/shop/CartView";
import { auth } from "@/lib/auth";

const CartPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=/cart");
  }

  return <CartView />;
};

export default CartPage;
