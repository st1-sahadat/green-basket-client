"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CircleCheck,
  CircleX,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useCart } from "@/context/CartContext";

interface PaymentResultProps {
  status: "success" | "fail" | "cancel";
}

const PaymentResult = ({ status }: PaymentResultProps) => {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const method = searchParams.get("method");
  const reason = searchParams.get("reason");
  const { clearCart } = useCart();

  useEffect(() => {
    if (status === "success") {
      void clearCart();
    }
  }, [status, clearCart]);

  const isCod = method === "cod";
  const isSuccess = status === "success";
  const isFail = status === "fail";

  const title = isSuccess
    ? isCod
      ? "Order placed successfully"
      : "Payment successful"
    : isFail
      ? "Payment failed"
      : "Payment cancelled";

  const message = isSuccess
    ? isCod
      ? "Your order is confirmed. Please keep the exact amount ready and pay with cash when your groceries arrive."
      : "Thank you! Your payment was confirmed and your order is now being prepared for delivery."
    : isFail
      ? reason || "Your payment could not be completed. Your cart is still saved so you can try again."
      : "You cancelled the payment before completing it. Your cart is still saved so you can try again.";

  const Icon = isSuccess ? CircleCheck : isFail ? CircleX : XCircle;
  const iconClasses = isSuccess
    ? "bg-green-100 text-green-700"
    : "bg-red-100 text-red-600";

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="flex flex-col items-center rounded-2xl border border-green-100 bg-white px-6 py-10 text-center shadow-sm sm:px-10">
          <span
            className={`flex h-16 w-16 items-center justify-center rounded-2xl ${iconClasses}`}
          >
            <Icon className="h-9 w-9" aria-hidden="true" />
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-gray-900">
            {title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-600">
            {message}
          </p>

          {(bookingId || isCod) && (
            <dl className="mt-6 w-full max-w-md space-y-2 rounded-xl bg-green-50/60 px-4 py-3 text-left text-sm">
              {bookingId && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <dt className="text-gray-600">Booking ID</dt>
                  <dd className="break-all font-mono text-xs font-semibold text-gray-900">
                    {bookingId}
                  </dd>
                </div>
              )}
              {isSuccess && isCod && (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-gray-600">Payment method</dt>
                  <dd className="font-semibold text-gray-900">Cash on Delivery</dd>
                </div>
              )}
            </dl>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {isSuccess ? (
              <>
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Continue Shopping
                </Link>
                <Link
                  href="/"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-green-200 bg-white px-6 text-sm font-medium text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
                >
                  Back to Home
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/cart"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to Cart
                </Link>
                <Link
                  href="/checkout"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-green-200 bg-white px-6 text-sm font-medium text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
                >
                  Try Checkout Again
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;
