"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CircleAlert, Home, LayoutDashboard, RotateCw } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { dashboardPathForRole } from "@/lib/roles";

const AppError = ({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) => {
  const { data: session } = authClient.useSession();
  const dashboardHref = session?.user
    ? dashboardPathForRole(session.user.role)
    : "/dashboard";

  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-green-50/40 px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <CircleAlert className="h-8 w-8" aria-hidden="true" />
      </span>
      <p className="mt-6 text-sm font-bold uppercase tracking-[0.25em] text-red-500">
        Something went wrong
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
        We hit an unexpected error
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-gray-600 sm:text-base">
        Please try again. If the problem continues, go back to the home page or
        open your dashboard.
      </p>
      {error.digest && (
        <p className="mt-2 text-xs text-gray-400">Reference: {error.digest}</p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
        >
          <RotateCw className="h-4 w-4" aria-hidden="true" />
          Try Again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-6 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Home
        </Link>
        <Link
          href={dashboardHref}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-6 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          Dashboard
        </Link>
      </div>
    </div>
  );
};

export default AppError;
