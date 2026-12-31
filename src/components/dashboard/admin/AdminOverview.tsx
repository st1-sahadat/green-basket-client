"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CircleDollarSign,
  ClipboardList,
  Clock3,
  Package,
  ReceiptText,
  Store,
  Truck,
  UserCheck,
  Users,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { AdminStats } from "@/lib/dashboard-types";
import { formatBDT } from "@/lib/product";
import {
  ApiErrorState,
  DashboardPageHeader,
  StatCard,
  StatGridSkeleton,
} from "@/components/dashboard/DashboardStates";

const AdminOverview = ({ userName }: { userName?: string }) => {
  const { data: session } = authClient.useSession();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStats(await apiRequest<AdminStats>("/dashboard/admin/stats"));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load the admin statistics.",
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
        eyebrow="Admin Dashboard"
        title={firstName ? `Welcome back, ${firstName}` : "Overview"}
        description="A live snapshot of customers, managers, stores, products, orders, and successful payment revenue."
        action={
          <>
            <Link
              href="/dashboard/admin/managers"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              Store Managers
            </Link>
            <Link
              href="/dashboard/admin/transactions"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
            >
              <ReceiptText className="h-4 w-4" aria-hidden="true" />
              Transactions
            </Link>
          </>
        }
      />

      {error ? (
        <ApiErrorState message={error} onRetry={() => void loadStats()} />
      ) : loading || !stats ? (
        <StatGridSkeleton count={8} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Customers"
            value={stats.totalCustomers}
            icon={Users}
            tone="green"
          />
          <StatCard
            label="Total Store Managers"
            value={stats.totalStoreManagers}
            icon={UserCheck}
            tone="sky"
          />
          <StatCard
            label="Total Stores"
            value={stats.totalStores}
            icon={Store}
            tone="green"
          />
          <StatCard
            label="Total Products"
            value={stats.totalProducts}
            icon={Package}
            tone="green"
          />
          <StatCard
            label="Total Orders"
            value={stats.totalOrders}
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
            label="Delivered Orders"
            value={stats.deliveredOrders}
            icon={Truck}
            tone="sky"
          />
          <StatCard
            label="Total Revenue"
            value={formatBDT(stats.totalRevenue)}
            hint="Successful payments only"
            icon={CircleDollarSign}
            tone="green"
          />
        </div>
      )}
    </div>
  );
};

export default AdminOverview;
