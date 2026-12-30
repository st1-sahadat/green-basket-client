import Link from "next/link";
import { ArrowLeft, Compass, Home, LayoutDashboard, ShoppingBasket } from "lucide-react";

const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-green-50/40 px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-600 text-white shadow-sm">
        <ShoppingBasket className="h-8 w-8" aria-hidden="true" />
      </span>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.25em] text-green-600">
        Error 404
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-gray-600 sm:text-base">
        The page you are looking for doesn&apos;t exist or may have been moved.
        Let&apos;s get you back to fresh groceries.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-6 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          Browse Shop
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-6 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          Dashboard
        </Link>
      </div>

      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition-colors hover:text-green-600"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Return to storefront
      </Link>
    </div>
  );
};

export default NotFound;
