import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CheckoutForm from "@/components/shop/CheckoutForm";
import { auth } from "@/lib/auth";

const CheckoutPage = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in?callbackUrl=/checkout");
  }

  return (
    <CheckoutForm
      user={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      }}
    />
  );
};

export default CheckoutPage;
