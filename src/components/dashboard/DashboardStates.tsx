"use client";

import { useEffect, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  CircleAlert,
  Inbox,
  LoaderCircle,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";

/* ------------------------------- Page header ------------------------------ */

export function DashboardPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-gray-600">
            {description}
          </p>
        )}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

/* --------------------------------- Stat card ------------------------------ */

const statTones = {
  green: "bg-green-50 text-green-700",
  amber: "bg-amber-50 text-amber-600",
  red: "bg-red-50 text-red-600",
  sky: "bg-sky-50 text-sky-600",
  gray: "bg-gray-100 text-gray-600",
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "green",
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof statTones;
}) {
  return (
    <div className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
          {label}
        </p>
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${statTones[tone]}`}
        >
          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-3">
        <div className="h-3.5 w-24 animate-pulse rounded bg-gray-100" />
        <div className="h-9 w-9 animate-pulse rounded-xl bg-green-50" />
      </div>
      <div className="mt-3 h-7 w-16 animate-pulse rounded bg-gray-100" />
    </div>
  );
}

export function StatGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <StatCardSkeleton key={index} />
      ))}
    </div>
  );
}

/* ---------------------------------- States -------------------------------- */

export function EmptyState({
  title,
  message,
  icon: Icon = Inbox,
  action,
}: {
  title: string;
  message: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-green-200 bg-green-50/40 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-bold text-gray-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm leading-6 text-gray-600">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ApiErrorState({
  message,
  onRetry,
  title = "We couldn't load this data.",
}: {
  message: string;
  onRetry?: () => void;
  title?: string;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">{title}</p>
          <p className="mt-0.5 leading-6">{message}</p>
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

export function TableSkeleton({
  rows = 5,
  columns = 5,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm"
      aria-hidden="true"
    >
      <div className="hidden gap-4 border-b border-green-100 bg-green-50/50 px-4 py-3 sm:flex">
        {Array.from({ length: columns }).map((_, index) => (
          <div
            key={index}
            className="h-3.5 flex-1 animate-pulse rounded bg-green-100"
          />
        ))}
      </div>
      <div className="divide-y divide-green-50">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4"
          >
            {Array.from({ length: columns }).map((_, colIndex) => (
              <div
                key={colIndex}
                className="h-4 flex-1 animate-pulse rounded bg-gray-100"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PanelSkeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-2xl border border-green-100 bg-white ${className}`}
      aria-hidden="true"
    />
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <LoaderCircle
      className={`${className} animate-spin`}
      aria-hidden="true"
    />
  );
}

/* ------------------------------- Status badge ----------------------------- */

const statusStyles: Record<string, string> = {
  paid: "bg-green-50 text-green-700 ring-green-600/10",
  delivered: "bg-green-50 text-green-700 ring-green-600/10",
  active: "bg-green-50 text-green-700 ring-green-600/10",
  "in stock": "bg-green-50 text-green-700 ring-green-600/10",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/10",
  initiated: "bg-amber-50 text-amber-700 ring-amber-600/10",
  confirmed: "bg-amber-50 text-amber-700 ring-amber-600/10",
  processing: "bg-sky-50 text-sky-700 ring-sky-600/10",
  "ready for delivery": "bg-sky-50 text-sky-700 ring-sky-600/10",
  "out for delivery": "bg-sky-50 text-sky-700 ring-sky-600/10",
  failed: "bg-red-50 text-red-700 ring-red-600/10",
  cancelled: "bg-red-50 text-red-700 ring-red-600/10",
  inactive: "bg-gray-100 text-gray-600 ring-gray-500/10",
  "out of stock": "bg-red-50 text-red-700 ring-red-600/10",
};

export function StatusBadge({ status }: { status?: string | null }) {
  const value = (status ?? "unknown").trim().toLowerCase();
  const style = statusStyles[value] ?? "bg-gray-100 text-gray-700 ring-gray-500/10";
  const label = value.charAt(0).toUpperCase() + value.slice(1);
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${style}`}
    >
      {label}
    </span>
  );
}

/* ------------------------------ Confirm dialog ---------------------------- */

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  busy = false,
  tone = "danger",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  tone?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={() => !busy && onCancel()}
        className="absolute inset-0 cursor-default bg-gray-900/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="relative w-full max-w-md rounded-2xl border border-green-100 bg-white p-6 shadow-xl"
      >
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${
            tone === "danger"
              ? "bg-red-50 text-red-600"
              : "bg-green-50 text-green-700"
          }`}
        >
          <TriangleAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2
          id="confirm-dialog-title"
          className="mt-4 text-lg font-bold text-gray-900"
        >
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-gray-600">{message}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
              tone === "danger"
                ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-600"
                : "bg-green-600 hover:bg-green-700 focus-visible:ring-green-600"
            }`}
          >
            {busy && <Spinner />}
            {busy ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DashboardAuthSkeleton() {
  return (
    <div
      className="flex min-h-screen bg-[#f6faf6]"
      aria-busy="true"
      aria-label="Loading dashboard"
    >
      <aside className="hidden w-64 shrink-0 border-r border-green-100 bg-white p-4 lg:block">
        <div className="flex items-center gap-2.5" aria-hidden="true">
          <div className="h-9 w-9 animate-pulse rounded-lg bg-green-100" />
          <div className="h-5 w-28 animate-pulse rounded bg-green-100" />
        </div>
        <div className="mt-8 space-y-2" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-10 w-full animate-pulse rounded-lg bg-gray-100"
            />
          ))}
        </div>
        <div
          className="mt-8 h-24 animate-pulse rounded-xl border border-green-100 bg-green-50/60"
          aria-hidden="true"
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div
          className="flex h-16 items-center gap-3 border-b border-green-100 bg-white px-4 sm:px-6"
          aria-hidden="true"
        >
          <div className="h-8 w-8 animate-pulse rounded-lg bg-gray-100" />
          <div className="h-4 w-36 animate-pulse rounded bg-gray-100" />
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="space-y-6" aria-hidden="true">
            <div className="space-y-2">
              <div className="h-3.5 w-24 animate-pulse rounded bg-green-100" />
              <div className="h-8 w-56 animate-pulse rounded bg-gray-100" />
              <div className="h-4 w-full max-w-md animate-pulse rounded bg-gray-100" />
            </div>
            <StatGridSkeleton count={8} />
            <TableSkeleton rows={5} columns={5} />
          </div>
        </main>
      </div>
    </div>
  );
}

/* --------------------------------- Helpers -------------------------------- */

export const formatDateTime = (value?: string | null): string => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatDate = (value?: string | null): string => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};
