"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardList, RefreshCw } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api";
import {
  ORDER_STATUS_OPTIONS,
  type ManagerOrder,
} from "@/lib/dashboard-types";
import { formatBDT } from "@/lib/product";
import {
  ApiErrorState,
  DashboardPageHeader,
  EmptyState,
  Spinner,
  StatusBadge,
  TableSkeleton,
  formatDateTime,
} from "@/components/dashboard/DashboardStates";

const formatStatusLabel = (status: string) =>
  status.charAt(0).toUpperCase() + status.slice(1);

const ManagerOrders = () => {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const rows = await apiRequest<ManagerOrder[]>("/dashboard/manager/orders");
      setOrders(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load orders for your store.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (order: ManagerOrder, nextStatus: string) => {
    if (nextStatus === order.orderStatus || updatingId) return;
    setUpdatingId(order.id);
    try {
      const updated = await apiRequest<ManagerOrder>(
        `/dashboard/manager/orders/${encodeURIComponent(order.id)}/status`,
        { method: "PATCH", body: { orderStatus: nextStatus } },
      );
      toast.add({
        title: "Order status updated",
        description: `Order ${order.orderId} is now "${formatStatusLabel(updated.orderStatus)}".`,
        type: "success",
      });
      await loadOrders(true);
    } catch (err) {
      toast.add({
        title: "Could not update order",
        description:
          err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Store Manager · Orders"
        title="Manage Orders"
        description="Orders that include products from your assigned store. Update the order status as fulfilment progresses."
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
          icon={ClipboardList}
          title="No orders yet"
          message="When customers order products from your store, their orders will appear here with status controls."
        />
      ) : (
        <>
          <p className="text-sm text-gray-500" aria-live="polite">
            <span className="font-semibold text-gray-800">{orders.length}</span>{" "}
            {orders.length === 1 ? "order" : "orders"} containing your store&apos;s
            products
          </p>

          <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-green-50 text-left text-sm">
                <thead className="bg-green-50/50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">Order No.</th>
                    <th scope="col" className="px-4 py-3.5">Customer</th>
                    <th scope="col" className="px-4 py-3.5">Date</th>
                    <th scope="col" className="px-4 py-3.5">Items</th>
                    <th scope="col" className="px-4 py-3.5">Total</th>
                    <th scope="col" className="px-4 py-3.5">Payment</th>
                    <th scope="col" className="px-4 py-3.5">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-50">
                  {orders.map((order) => {
                    const busy = updatingId === order.id;
                    return (
                      <tr key={order.id} className="align-top hover:bg-green-50/30">
                        <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-gray-900">
                          {order.orderId || "—"}
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-gray-900">
                            {order.customerName}
                          </p>
                          {order.customerEmail && (
                            <p className="text-xs text-gray-500">
                              {order.customerEmail}
                            </p>
                          )}
                          {order.phone && (
                            <p className="text-xs text-gray-500">{order.phone}</p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-gray-500">
                          {formatDateTime(order.createdAt)}
                        </td>
                        <td className="px-4 py-3.5">
                          <ul className="space-y-1 text-xs text-gray-600">
                            {order.storeItems.map((item, index) => (
                              <li key={`${order.id}-${index}`}>
                                <span className="font-medium text-gray-800">
                                  {item.name}
                                </span>{" "}
                                × {item.quantity}
                              </li>
                            ))}
                            {order.storeItems.length === 0 && (
                              <li className="text-gray-400">No store items</li>
                            )}
                          </ul>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-gray-900">
                          {formatBDT(order.totalAmount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <label
                              htmlFor={`order-status-${order.id}`}
                              className="sr-only"
                            >
                              Order status for {order.orderId}
                            </label>
                            <select
                              id={`order-status-${order.id}`}
                              value={order.orderStatus}
                              disabled={busy}
                              onChange={(event) =>
                                void handleStatusChange(order, event.target.value)
                              }
                              className="h-10 min-w-44 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition-colors focus:border-green-500 focus:ring-2 focus:ring-green-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {ORDER_STATUS_OPTIONS.map((status) => (
                                <option key={status} value={status}>
                                  {formatStatusLabel(status)}
                                </option>
                              ))}
                            </select>
                            {busy && <Spinner className="h-4 w-4 text-green-600" />}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ManagerOrders;
