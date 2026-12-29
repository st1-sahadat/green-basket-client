import { Suspense } from "react";
import PaymentResult from "@/components/shop/PaymentResult";

const PaymentSuccessPage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16">
          <div className="h-72 animate-pulse rounded-2xl bg-green-50" />
        </div>
      }
    >
      <PaymentResult status="success" />
    </Suspense>
  );
};

export default PaymentSuccessPage;
