"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Package,
  ShoppingCart,
  XCircle,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { CustomerStatsData } from "@/lib/dashboard-types";
import { formatBDT } from "@/lib/product";
import {
  ApiErrorState,
  DashboardPageHeader,
  EmptyState,
  StatCard,
  StatGridSkeleton,
  StatusBadge,
  TableSkeleton,
  formatDate,
} from "@/components/dashboard/DashboardStates";

const CustomerOverview = ({ userName }: { userName?: string }) => {
  const { data: session } = authClient.useSession();
  const [data, setData] = useState<CustomerStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    try {
      setData(
        await apiRequest<CustomerStatsData>("/dashboard/customer/stats"),
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your dashboard statistics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const displayName = userName ?? session?.user?.name ?? undefined;
  const firstName = displayName?.trim().split(/\s+/)[0];

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Customer Dashboard"
        title={firstName ? `Welcome back, ${firstName}` : "Overview"}
        description="Track your orders and jump back into shopping fresh groceries."
        action={
          <>
            <Link
              href="/dashboard/customer/cart"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              My Cart
            </Link>
            <Link
              href="/shop"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
            >
              Continue Shopping
            </Link>
          </>
        }
      />

      {error ? (
        <ApiErrorState message={error} onRetry={() => void loadStats()} />
      ) : loading || !data ? (
        <div className="space-y-6">
          <StatGridSkeleton count={4} />
          <TableSkeleton rows={3} columns={5} />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Orders"
              value={data.stats.totalOrders}
              icon={ClipboardList}
              tone="green"
            />
            <StatCard
              label="Pending Orders"
              value={data.stats.pendingOrders}
              hint="Still being prepared or delivered"
              icon={Clock3}
              tone="amber"
            />
            <StatCard
              label="Completed Orders"
              value={data.stats.completedOrders}
              hint="Delivered to you"
              icon={CheckCircle2}
              tone="sky"
            />
            <StatCard
              label="Cancelled Orders"
              value={data.stats.cancelledOrders}
              icon={XCircle}
              tone="red"
            />
          </div>

          <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
                <p className="mt-0.5 text-sm text-gray-600">
                  Your latest 5 orders and their current status.
                </p>
              </div>
              <Link
                href="/dashboard/customer/orders"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-600 transition-colors hover:text-green-700"
              >
                View all orders
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {data.recentOrders.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  icon={Package}
                  title="No orders yet"
                  message="You haven't placed any orders yet. Browse the shop and add something fresh to your basket."
                  action={
                    <Link
                      href="/shop"
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
                    >
                      Start Shopping
                    </Link>
                  }
                />
              </div>
            ) : (
              <ul className="mt-5 divide-y divide-green-50">
                {data.recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-mono text-sm font-semibold text-gray-900">
                          {order.orderId}
                        </p>
                        <StatusBadge status={order.orderStatus} />
                      </div>
                      <p className="mt-1 text-sm text-gray-600">
                        {order.storeName} · {order.itemCount}{" "}
                        {order.itemCount === 1 ? "item" : "items"} ·{" "}
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                      <p className="font-bold text-gray-900">
                        {formatBDT(order.totalAmount)}
                      </p>
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default CustomerOverview;
