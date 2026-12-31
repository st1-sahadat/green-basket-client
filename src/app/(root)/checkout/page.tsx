"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import CheckoutForm, {
  CheckoutPageSkeleton,
} from "@/components/shop/CheckoutForm";
import { authClient } from "@/lib/auth-client";

const CheckoutPage = () => {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/sign-in?callbackUrl=%2Fcheckout");
    }
  }, [isPending, user, router]);

  if (isPending || !user) {
    return <CheckoutPageSkeleton />;
  }

  return (
    <CheckoutForm
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
      }}
    />
  );
};

export default CheckoutPage;
