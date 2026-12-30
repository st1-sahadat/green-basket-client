"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Package, RefreshCw, XCircle } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api";
import type { CustomerOrder } from "@/lib/dashboard-types";
import { formatBDT } from "@/lib/product";
import {
  ApiErrorState,
  ConfirmDialog,
  DashboardPageHeader,
  EmptyState,
  Spinner,
  StatusBadge,
  TableSkeleton,
  formatDateTime,
} from "@/components/dashboard/DashboardStates";

const CustomerOrders = () => {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<CustomerOrder | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const rows = await apiRequest<CustomerOrder[]>(
        "/dashboard/customer/orders",
      );
      setOrders(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load your orders.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleCancel = async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      await apiRequest(
        `/dashboard/customer/orders/${encodeURIComponent(cancelTarget.id)}/cancel`,
        { method: "PATCH" },
      );
      toast.add({
        title: "Order cancelled",
        description: `Order ${cancelTarget.orderId} has been cancelled.`,
        type: "success",
      });
      setCancelTarget(null);
      await loadOrders(true);
    } catch (err) {
      toast.add({
        title: "Could not cancel order",
        description:
          err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Customer · Orders"
        title="My Orders"
        description="Track every order you have placed. You can cancel pending or confirmed orders that haven't been paid online."
        action={
          <button
            type="button"
            onClick={() => void loadOrders(true)}
            disabled={loading || refreshing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {refreshing ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            )}
            Refresh
          </button>
        }
      />

      {error && !loading ? (
        <ApiErrorState message={error} onRetry={() => void loadOrders()} />
      ) : loading ? (
        <TableSkeleton rows={4} columns={6} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          message="When you place an order from the shop, it will appear here with live payment and delivery statuses."
          action={
            <Link
              href="/shop"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
            >
              Start Shopping
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-sm text-gray-500" aria-live="polite">
            <span className="font-semibold text-gray-800">{orders.length}</span>{" "}
            {orders.length === 1 ? "order" : "orders"} placed
          </p>

          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-mono text-sm font-bold text-gray-900">
                        {order.orderId}
                      </h2>
                      <StatusBadge status={order.orderStatus} />
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Total</p>
                      <p className="text-lg font-bold text-green-700">
                        {formatBDT(order.totalAmount)}
                      </p>
                    </div>
                    {order.canCancel && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(order)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid gap-4 border-t border-green-50 pt-4 sm:grid-cols-[1fr_220px]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Store
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-gray-900">
                      {order.storeName}
                    </p>

                    <ul className="mt-3 space-y-2">
                      {order.items.map((item, index) => (
                        <li
                          key={`${order.id}-${item.productId}-${index}`}
                          className="flex items-center gap-3 text-sm"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-green-100 bg-green-50 text-green-600">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name}
                                width={48}
                                height={48}
                                unoptimized
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-gray-800">
                            {item.name}
                          </span>
                          <span className="whitespace-nowrap text-xs text-gray-500">
                            {item.quantity} × {formatBDT(item.unitPrice)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-green-50/50 p-3.5 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Delivery Details
                    </p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {order.shipping.customerName || "—"}
                    </p>
                    {order.shipping.phone && (
                      <p className="text-xs text-gray-600">{order.shipping.phone}</p>
                    )}
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      {[
                        order.shipping.address,
                        order.shipping.area,
                        order.shipping.city,
                      ]
                        .filter(Boolean)
                        .join(", ") || "No address on file"}
                    </p>
                    <p className="mt-2 text-xs text-gray-500">
                      Payment:{" "}
                      <span className="font-medium text-gray-700">
                        {order.paymentMethod}
                      </span>
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <ConfirmDialog
        open={cancelTarget !== null}
        title="Cancel this order?"
        message={
          cancelTarget
            ? `Order ${cancelTarget.orderId} (${formatBDT(cancelTarget.totalAmount)}) will be cancelled. This action cannot be undone.`
            : ""
        }
        confirmLabel="Cancel Order"
        cancelLabel="Keep Order"
        tone="danger"
        busy={cancelling}
        onConfirm={() => void handleCancel()}
        onCancel={() => {
          if (!cancelling) setCancelTarget(null);
        }}
      />
    </div>
  );
};

export default CustomerOrders;
