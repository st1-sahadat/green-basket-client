"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Clock3,
  Package,
  PackageCheck,
  PackageX,
  Store,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { ManagerStatsData } from "@/lib/dashboard-types";
import { formatBDT } from "@/lib/product";
import {
  ApiErrorState,
  DashboardPageHeader,
  EmptyState,
  StatCard,
  StatGridSkeleton,
} from "@/components/dashboard/DashboardStates";

const ManagerOverview = ({ userName }: { userName?: string }) => {
  const { data: session } = authClient.useSession();
  const [data, setData] = useState<ManagerStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await apiRequest<ManagerStatsData>("/dashboard/manager/stats"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your store statistics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    const fetchInitialStats = async () => {
      try {
        const initialData = await apiRequest<ManagerStatsData>(
          "/dashboard/manager/stats",
        );
        if (!ignore) setData(initialData);
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load your store statistics.",
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    void fetchInitialStats();

    return () => {
      ignore = true;
    };
  }, []);

  const displayName = userName ?? session?.user?.name ?? undefined;
  const firstName = displayName?.trim().split(/\s+/)[0];
  const stats = data?.stats;
  const store = data?.store;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Store Manager"
        title={firstName ? `Welcome back, ${firstName}` : "Store Overview"}
        description="Real-time performance for products, stock, orders, and sales in your assigned store."
        action={
          <>
            <Link
              href="/dashboard/manager/products/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
            >
              <Package className="h-4 w-4" aria-hidden="true" />
              Add Product
            </Link>
            <Link
              href="/dashboard/manager/orders"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Manage Orders
            </Link>
          </>
        }
      />

      {error ? (
        <ApiErrorState message={error} onRetry={() => void loadStats()} />
      ) : loading || !data || !stats || !store ? (
        <StatGridSkeleton count={8} />
      ) : (
        <>
          <section className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-green-100 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                <Store className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-green-600">
                  My Assigned Store
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-gray-900">
                  {store.name}
                </h2>
                <p className="mt-0.5 text-sm text-gray-500">
                  {store.branchCode}
                  {store.area ? ` · ${store.area}` : ""}
                  {store.district ? `, ${store.district}` : ""}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/manager/store"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-green-200 bg-white px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
            >
              View My Store
            </Link>
          </section>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Products"
              value={stats.totalProducts}
              icon={Package}
              tone="green"
            />
            <StatCard
              label="Available Products"
              value={stats.availableProducts}
              hint="In stock and available to buy"
              icon={PackageCheck}
              tone="green"
            />
            <StatCard
              label="Low Stock"
              value={stats.lowStock}
              hint="Stock of 5 or fewer remaining"
              icon={AlertTriangle}
              tone="amber"
            />
            <StatCard
              label="Out of Stock"
              value={stats.outOfStock}
              icon={PackageX}
              tone="red"
            />
            <StatCard
              label="Total Orders"
              value={stats.totalOrders}
              hint="Orders containing your products"
              icon={ClipboardList}
              tone="green"
            />
            <StatCard
              label="Pending Orders"
              value={stats.pendingOrders}
              hint="Not yet delivered or cancelled"
              icon={Clock3}
              tone="amber"
            />
            <StatCard
              label="Completed Orders"
              value={stats.completedOrders}
              hint="Delivered orders"
              icon={CheckCircle2}
              tone="sky"
            />
            <StatCard
              label="Total Sales"
              value={formatBDT(stats.totalSales)}
              hint="Your store items, excluding cancelled orders"
              icon={CircleDollarSign}
              tone="green"
            />
          </div>

          {stats.totalProducts === 0 && (
            <EmptyState
              icon={Package}
              title="Your store has no products yet"
              message="Add your first product to start selling in your assigned store."
              action={
                <Link
                  href="/dashboard/manager/products/new"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
                >
                  Add Product
                </Link>
              }
            />
          )}
        </>
      )}
    </div>
  );
};

export default ManagerOverview;
