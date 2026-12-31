import type { ReactNode } from "react";
import { CircleAlert, Package, RefreshCw } from "lucide-react";

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm"
        >
          <div className="aspect-4/3 w-full animate-pulse bg-green-50" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-20 animate-pulse rounded-full bg-gray-100" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-gray-100" />
            <div className="h-3.5 w-1/2 animate-pulse rounded bg-gray-100" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-gray-100" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductError({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">We couldn&apos;t load products.</p>
          <p className="mt-0.5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </button>
      )}
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div
      className="bg-white"
      aria-busy="true"
      aria-label="Loading product details"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="mb-6 flex items-center gap-2" aria-hidden="true">
          <div className="h-4 w-14 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-3 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-16 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-3 animate-pulse rounded bg-gray-100" />
          <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
        </div>

        <div
          className="grid gap-8 lg:grid-cols-2 lg:gap-12"
          aria-hidden="true"
        >
          <div className="aspect-square w-full animate-pulse rounded-2xl border border-green-100 bg-green-50" />

          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <div className="h-6 w-20 animate-pulse rounded-full bg-green-50" />
              <div className="h-6 w-24 animate-pulse rounded-full bg-gray-100" />
            </div>

            <div className="mt-4 h-9 w-3/4 animate-pulse rounded bg-gray-100" />
            <div className="mt-4 h-4 w-40 animate-pulse rounded bg-gray-100" />
            <div className="mt-6 flex items-baseline gap-3">
              <div className="h-9 w-32 animate-pulse rounded bg-green-50" />
              <div className="h-5 w-20 animate-pulse rounded bg-gray-100" />
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-gray-100" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="h-12 w-full animate-pulse rounded-lg bg-gray-100 sm:w-48" />
              <div className="h-12 w-full animate-pulse rounded-lg bg-gray-100 sm:w-40" />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl border border-green-100 bg-green-50/40 p-5 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="space-y-1.5">
                  <div className="h-3 w-20 animate-pulse rounded bg-green-100" />
                  <div className="h-4 w-28 animate-pulse rounded bg-gray-100" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProductEmpty({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-green-200 bg-green-50/40 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
        <Package className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-bold text-gray-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm leading-6 text-gray-600">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
