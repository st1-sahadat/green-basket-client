"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CircleAlert,
  CreditCard,
  LoaderCircle,
  MapPin,
  Phone,
  ShoppingCart,
  Truck,
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { createOrder, initPayment } from "@/lib/order";
import { formatBDT, getEffectivePrice, getUnitLabel } from "@/lib/product";
import type { IProduct } from "@/lib/type";

export interface CheckoutUser {
  id: string;
  name?: string | null;
  email?: string | null;
}

interface CheckoutFormProps {
  user: CheckoutUser;
}

type PaymentMethod = "sslcommerz" | "cod";

interface FieldErrors {
  customerName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass = (hasError: boolean) =>
  `mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-200"
      : "border-gray-200 focus:border-green-500 focus:ring-green-200"
  }`;

const CheckoutForm = ({ user }: CheckoutFormProps) => {
  const router = useRouter();
  const { items, totalItems, totalPrice, hydrated } = useCart();

  const [customerName, setCustomerName] = useState(user.name ?? "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(user.email ?? "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("sslcommerz");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};

    if (!customerName.trim()) {
      nextErrors.customerName = "Full name is required.";
    }

    const digits = phone.replace(/\D/g, "");
    if (!phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (digits.length < 10 || digits.length > 15) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!address.trim()) {
      nextErrors.address = "Delivery address is required.";
    } else if (address.trim().length < 5) {
      nextErrors.address = "Please enter a complete delivery address.";
    }

    if (!city.trim()) {
      nextErrors.city = "City or district is required.";
    }

    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (items.length === 0) {
      setSubmitError("Your cart is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const booking = await createOrder({
        userId: user.id,
        items: items.map(({ product, quantity }) => ({
          productId: product._id,
          quantity,
        })),
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
        area: area.trim() || undefined,
        postalCode: postalCode.trim() || undefined,
        note: note.trim() || undefined,
        paymentMethod,
      });

      if (paymentMethod === "cod") {
        router.push(
          `/payment/success?bookingId=${encodeURIComponent(booking._id)}&method=cod`,
        );
        router.refresh();
        return;
      }

      const payment = await initPayment(booking._id);
      window.location.assign(payment.url);
    } catch (error) {
      console.error("Checkout failed:", error);
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Checkout failed. Please try again.",
      );
      setSubmitting(false);
    }
  };

  if (!hydrated) {
    return <CheckoutPageSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-dashed border-green-200 bg-green-50/40 px-6 py-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
              <ShoppingCart className="h-8 w-8" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-gray-900">
              Your cart is empty
            </h1>
            <p className="mt-2 text-sm leading-6 text-gray-600">
              Add some products to your cart before proceeding to checkout.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
            >
              Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const fieldError = (id: string, message?: string) =>
    message ? (
      <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
        {message}
      </p>
    ) : null;

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
              Secure Checkout
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Checkout
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Enter your delivery details and choose a payment method.
            </p>
          </div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-semibold text-green-600 transition-colors hover:text-green-700"
          >
            Back to Cart
          </Link>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start"
        >
          <div className="space-y-6">
            <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <User className="h-5 w-5 text-green-600" aria-hidden="true" />
                Contact Information
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="checkout-name"
                    name="customerName"
                    type="text"
                    autoComplete="name"
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.customerName)}
                    aria-describedby={
                      errors.customerName ? "checkout-name-error" : undefined
                    }
                    className={inputClass(Boolean(errors.customerName))}
                  />
                  {fieldError("checkout-name-error", errors.customerName)}
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Phone number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute left-3 top-1/2 mt-0.5 h-4 w-4 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />
                    <input
                      id="checkout-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="01XXXXXXXXX"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "checkout-phone-error" : undefined
                      }
                      className={`${inputClass(Boolean(errors.phone))} pl-9`}
                    />
                  </div>
                  {fieldError("checkout-phone-error", errors.phone)}
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="checkout-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "checkout-email-error" : undefined
                    }
                    className={inputClass(Boolean(errors.email))}
                  />
                  {fieldError("checkout-email-error", errors.email)}
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <MapPin className="h-5 w-5 text-green-600" aria-hidden="true" />
                Delivery Address
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Full address <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    placeholder="House, road, block, landmark..."
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={
                      errors.address ? "checkout-address-error" : undefined
                    }
                    className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:ring-2 ${
                      errors.address
                        ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                        : "border-gray-200 focus:border-green-500 focus:ring-green-200"
                    }`}
                  />
                  {fieldError("checkout-address-error", errors.address)}
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-sm font-medium text-gray-700"
                  >
                    City / District <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="checkout-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="Dhaka"
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={
                      errors.city ? "checkout-city-error" : undefined
                    }
                    className={inputClass(Boolean(errors.city))}
                  />
                  {fieldError("checkout-city-error", errors.city)}
                </div>

                <div>
                  <label
                    htmlFor="checkout-area"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Area / Thana
                  </label>
                  <input
                    id="checkout-area"
                    name="area"
                    type="text"
                    autoComplete="address-level3"
                    value={area}
                    onChange={(event) => setArea(event.target.value)}
                    placeholder="Dhanmondi"
                    className={inputClass(false)}
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-postal"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Postal code
                  </label>
                  <input
                    id="checkout-postal"
                    name="postalCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={postalCode}
                    onChange={(event) => setPostalCode(event.target.value)}
                    placeholder="1209"
                    className={inputClass(false)}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-note"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Delivery note <span className="text-gray-400">(optional)</span>
                  </label>
                  <textarea
                    id="checkout-note"
                    name="note"
                    rows={2}
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                    placeholder="Any special instructions for delivery..."
                    className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-green-500 focus:ring-2 focus:ring-green-200"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
                <CreditCard className="h-5 w-5 text-green-600" aria-hidden="true" />
                Payment Method
              </h2>
              <div className="mt-5 grid gap-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === "sslcommerz"
                      ? "border-green-500 bg-green-50 ring-1 ring-green-500"
                      : "border-gray-200 hover:border-green-300 hover:bg-green-50/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="sslcommerz"
                    checked={paymentMethod === "sslcommerz"}
                    onChange={() => setPaymentMethod("sslcommerz")}
                    className="mt-0.5 h-4 w-4 accent-green-600"
                  />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <CreditCard className="h-4 w-4 text-green-600" aria-hidden="true" />
                      Online Payment (SSLCommerz)
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-gray-600">
                      Pay securely with cards, mobile banking, or internet banking.
                    </span>
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                    paymentMethod === "cod"
                      ? "border-green-500 bg-green-50 ring-1 ring-green-500"
                      : "border-gray-200 hover:border-green-300 hover:bg-green-50/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="mt-0.5 h-4 w-4 accent-green-600"
                  />
                  <span>
                    <span className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <Truck className="h-4 w-4 text-green-600" aria-hidden="true" />
                      Cash on Delivery
                    </span>
                    <span className="mt-1 block text-xs leading-5 text-gray-600">
                      Pay with cash when your order is delivered.
                    </span>
                  </span>
                </label>
              </div>
            </section>
          </div>

          <aside className="rounded-2xl border border-green-100 bg-green-50/40 p-5 lg:sticky lg:top-24">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => {
                const unitPrice = getEffectivePrice(product);
                const unitLabel = getUnitLabel(product as IProduct);
                return (
                  <li
                    key={product._id}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-medium text-gray-900">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {quantity} × {formatBDT(unitPrice)}
                        {unitLabel ? ` · ${unitLabel}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-gray-900">
                      {formatBDT(unitPrice * quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <dl className="mt-4 space-y-3 border-t border-green-100 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-gray-600">Items ({totalItems})</dt>
                <dd className="font-semibold text-gray-900">
                  {formatBDT(totalPrice)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-gray-600">Delivery</dt>
                <dd className="font-medium text-green-700">Free</dd>
              </div>
              <div className="border-t border-green-100 pt-3">
                <div className="flex items-baseline justify-between">
                  <dt className="text-base font-bold text-gray-900">Total</dt>
                  <dd className="text-xl font-bold text-green-700">
                    {formatBDT(totalPrice)}
                  </dd>
                </div>
              </div>
            </dl>

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {paymentMethod === "sslcommerz"
                    ? "Redirecting to payment..."
                    : "Placing order..."}
                </>
              ) : paymentMethod === "sslcommerz" ? (
                <>
                  <CreditCard className="h-4 w-4" aria-hidden="true" />
                  Pay {formatBDT(totalPrice)}
                </>
              ) : (
                <>
                  <Truck className="h-4 w-4" aria-hidden="true" />
                  Place Order
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs leading-5 text-gray-500">
              {paymentMethod === "sslcommerz"
                ? "You will be redirected to SSLCommerz to complete payment securely."
                : "Pay in cash when your order is delivered."}
            </p>
          </aside>
        </form>
      </div>
    </div>
  );
};

export const CheckoutPageSkeleton = () => {
  return (
    <div
      className="bg-white"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="space-y-3" aria-hidden="true">
          <div className="h-3 w-32 animate-pulse rounded bg-green-100" />
          <div className="h-9 w-48 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-72 max-w-full animate-pulse rounded bg-gray-100" />
        </div>
        <div
          className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px] lg:items-start"
          aria-hidden="true"
        >
          <div className="space-y-6">
            <div className="h-56 animate-pulse rounded-2xl border border-green-100 bg-white shadow-sm" />
            <div className="h-72 animate-pulse rounded-2xl border border-green-100 bg-white shadow-sm" />
            <div className="h-44 animate-pulse rounded-2xl border border-green-100 bg-white shadow-sm" />
          </div>
          <div className="h-80 animate-pulse rounded-2xl border border-green-100 bg-green-50/40" />
        </div>
      </div>
    </div>
  );
};

export default CheckoutForm;
