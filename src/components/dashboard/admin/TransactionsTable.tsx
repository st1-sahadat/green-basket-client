"use client";

import { useCallback, useEffect, useState } from "react";
import { ReceiptText } from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  PAYMENT_STATUS_FILTERS,
  type TransactionRow,
} from "@/lib/dashboard-types";
import { formatBDT } from "@/lib/product";
import {
  ApiErrorState,
  DashboardPageHeader,
  EmptyState,
  StatusBadge,
  TableSkeleton,
  formatDateTime,
} from "@/components/dashboard/DashboardStates";

type PaymentFilter = (typeof PAYMENT_STATUS_FILTERS)[number];

const filterLabel = (filter: PaymentFilter) =>
  filter === "all" ? "All" : filter.charAt(0).toUpperCase() + filter.slice(1);

const TransactionsTable = () => {
  const [filter, setFilter] = useState<PaymentFilter>("all");
  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTransactions = useCallback(async (status: PaymentFilter) => {
    setLoading(true);
    setError(null);
    try {
      const query = status === "all" ? "" : `?status=${encodeURIComponent(status)}`;
      const rows = await apiRequest<TransactionRow[]>(
        `/dashboard/admin/transactions${query}`,
      );
      setTransactions(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load transactions.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTransactions(filter);
  }, [filter, loadTransactions]);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin · Payments"
        title="Transactions"
        description="Every SSLCommerz payment attempted on GreenBasket, linked to its order and customer."
      />

      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter transactions by payment status"
      >
        {PAYMENT_STATUS_FILTERS.map((status) => {
          const active = filter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              aria-pressed={active}
              className={`inline-flex h-9 items-center justify-center rounded-full border px-4 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 ${
                active
                  ? "border-green-600 bg-green-600 text-white shadow-sm"
                  : "border-green-100 bg-white text-gray-700 hover:border-green-300 hover:bg-green-50 hover:text-green-700"
              }`}
            >
              {filterLabel(status)}
            </button>
          );
        })}
      </div>

      {error ? (
        <ApiErrorState
          message={error}
          onRetry={() => void loadTransactions(filter)}
        />
      ) : loading ? (
        <TableSkeleton rows={4} columns={6} />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No transactions found"
          message={
            filter === "all"
              ? "No payments have been initiated yet. Transactions will appear here once customers start checking out."
              : `There are no ${filter} transactions right now. Try a different payment status filter.`
          }
          action={
            filter !== "all" ? (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-green-700"
              >
                Show all transactions
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <p className="text-sm text-gray-500" aria-live="polite">
            Showing{" "}
            <span className="font-semibold text-gray-800">
              {transactions.length}
            </span>{" "}
            {transactions.length === 1 ? "transaction" : "transactions"}
            {filter !== "all" && (
              <>
                {" "}
                with status{" "}
                <span className="font-semibold text-green-700">{filter}</span>
              </>
            )}
          </p>

          <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-green-50 text-left text-sm">
                <thead className="bg-green-50/50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">Transaction ID</th>
                    <th scope="col" className="px-4 py-3.5">Order No.</th>
                    <th scope="col" className="px-4 py-3.5">Customer</th>
                    <th scope="col" className="px-4 py-3.5">Amount</th>
                    <th scope="col" className="px-4 py-3.5">Payment Status</th>
                    <th scope="col" className="px-4 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-50">
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="hover:bg-green-50/30">
                      <td className="max-w-56 px-4 py-3.5">
                        <span
                          className="block truncate font-mono text-xs text-gray-700"
                          title={transaction.transactionId}
                        >
                          {transaction.transactionId || "—"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-gray-900">
                        {transaction.orderId || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-gray-900">
                          {transaction.customerName}
                        </p>
                        {transaction.customerEmail && (
                          <p className="text-xs text-gray-500">
                            {transaction.customerEmail}
                          </p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-gray-900">
                        {formatBDT(transaction.amount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={transaction.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-gray-500">
                        {formatDateTime(transaction.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default TransactionsTable;
