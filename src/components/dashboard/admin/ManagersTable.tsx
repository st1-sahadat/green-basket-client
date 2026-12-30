"use client";

import { useCallback, useEffect, useState } from "react";
import { Store, UserCheck, UserX, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api";
import type { BranchRow, StoreManagerRow } from "@/lib/dashboard-types";
import {
  ApiErrorState,
  ConfirmDialog,
  DashboardPageHeader,
  EmptyState,
  Spinner,
  StatusBadge,
  TableSkeleton,
  formatDate,
} from "@/components/dashboard/DashboardStates";

const getInitials = (name?: string, email?: string) => {
  const source = name?.trim() || email?.trim() || "";
  if (!source) return "M";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const branchOptionLabel = (branch: BranchRow) =>
  `${branch.name} · ${branch.branchCode}${
    branch.district ? ` · ${branch.district}` : ""
  }`;

const ManagersTable = () => {
  const [managers, setManagers] = useState<StoreManagerRow[]>([]);
  const [branches, setBranches] = useState<BranchRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storeBusyId, setStoreBusyId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<StoreManagerRow | null>(
    null,
  );
  const [statusBusy, setStatusBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [managerRows, branchRows] = await Promise.all([
        apiRequest<StoreManagerRow[]>("/dashboard/admin/managers"),
        apiRequest<BranchRow[]>("/dashboard/admin/branches"),
      ]);
      setManagers(Array.isArray(managerRows) ? managerRows : []);
      setBranches(Array.isArray(branchRows) ? branchRows : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load store managers.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleStoreChange = async (manager: StoreManagerRow, branchId: string) => {
    setStoreBusyId(manager.id);
    try {
      await apiRequest(`/dashboard/admin/managers/${manager.id}/store`, {
        method: "PATCH",
        body: { branchId: branchId || null },
      });
      const branch = branches.find((item) => item.id === branchId);
      toast.add({
        title: branch ? "Store assigned" : "Store removed",
        description: branch
          ? `${manager.name || manager.email} is now managing ${branch.name} (${branch.branchCode}).`
          : `${manager.name || manager.email} is no longer assigned to a store.`,
        type: "success",
      });
      await loadData();
    } catch (err) {
      toast.add({
        title: "Could not update store",
        description:
          err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setStoreBusyId(null);
    }
  };

  const handleStatusChange = async () => {
    if (!confirmTarget || statusBusy) return;
    const nextActive = !confirmTarget.isActive;
    setStatusBusy(true);
    try {
      await apiRequest(`/dashboard/admin/managers/${confirmTarget.id}/status`, {
        method: "PATCH",
        body: { isActive: nextActive },
      });
      toast.add({
        title: nextActive ? "Manager activated" : "Manager deactivated",
        description: `${confirmTarget.name || confirmTarget.email} can ${
          nextActive ? "now" : "no longer"
        } access the manager dashboard.`,
        type: "success",
      });
      setConfirmTarget(null);
      await loadData();
    } catch (err) {
      toast.add({
        title: "Could not update manager",
        description:
          err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setStatusBusy(false);
    }
  };

  const activeManagers = managers.filter((manager) => manager.isActive).length;

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin · Store Managers"
        title="Manage Store Managers"
        description="Assign each manager to a store, and activate or deactivate their dashboard access."
      />

      {error ? (
        <ApiErrorState message={error} onRetry={() => void loadData()} />
      ) : loading ? (
        <TableSkeleton rows={4} columns={5} />
      ) : managers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No store managers yet"
          message="Store managers will appear here as soon as they register with the store-manager role."
        />
      ) : (
        <>
          <p className="text-sm text-gray-500">
            <span className="font-semibold text-gray-800">{managers.length}</span>{" "}
            {managers.length === 1 ? "manager" : "managers"} ·{" "}
            <span className="font-semibold text-green-700">{activeManagers}</span>{" "}
            active
          </p>

          <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-green-50 text-left text-sm">
                <thead className="bg-green-50/50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">Manager</th>
                    <th scope="col" className="px-4 py-3.5">Assigned Store</th>
                    <th scope="col" className="px-4 py-3.5">Status</th>
                    <th scope="col" className="px-4 py-3.5">Joined</th>
                    <th scope="col" className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-50">
                  {managers.map((manager) => {
                    const busyStore = storeBusyId === manager.id;
                    return (
                      <tr key={manager.id} className="align-middle hover:bg-green-50/30">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <Avatar size="default">
                              {manager.image && (
                                <AvatarImage src={manager.image} alt={manager.name || manager.email} />
                              )}
                              <AvatarFallback className="bg-green-100 text-green-700">
                                {getInitials(manager.name, manager.email)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-gray-900">
                                {manager.name || "Unnamed manager"}
                              </p>
                              <p className="truncate text-xs text-gray-500">
                                {manager.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <Store className="h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
                            <label htmlFor={`store-${manager.id}`} className="sr-only">
                              Assigned store for {manager.name || manager.email}
                            </label>
                            <select
                              id={`store-${manager.id}`}
                              value={manager.store?.id ?? ""}
                              onChange={(event) =>
                                void handleStoreChange(manager, event.target.value)
                              }
                              disabled={busyStore}
                              className="h-10 min-w-44 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition-colors focus:border-green-500 focus:ring-2 focus:ring-green-200 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <option value="">Not assigned</option>
                              {branches.map((branch) => (
                                <option key={branch.id} value={branch.id}>
                                  {branchOptionLabel(branch)}
                                </option>
                              ))}
                            </select>
                            {busyStore && <Spinner className="h-4 w-4 text-green-600" />}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={manager.isActive ? "active" : "inactive"} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-gray-500">
                          {formatDate(manager.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setConfirmTarget(manager)}
                            className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                              manager.isActive
                                ? "border-red-200 bg-white text-red-600 hover:bg-red-50 focus-visible:ring-red-500/40"
                                : "border-green-200 bg-white text-green-700 hover:bg-green-50 focus-visible:ring-green-600/40"
                            }`}
                          >
                            {manager.isActive ? (
                              <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {manager.isActive ? "Deactivate" : "Activate"}
                          </button>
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

      <ConfirmDialog
        open={confirmTarget !== null}
        title={
          confirmTarget?.isActive ? "Deactivate manager?" : "Activate manager?"
        }
        message={
          confirmTarget?.isActive
            ? `${confirmTarget.name || confirmTarget.email} will immediately lose access to the manager dashboard and its APIs. You can reactivate the account at any time.`
            : `${confirmTarget?.name || confirmTarget?.email} will regain access to the manager dashboard for their assigned store.`
        }
        confirmLabel={confirmTarget?.isActive ? "Deactivate" : "Activate"}
        tone={confirmTarget?.isActive ? "danger" : "primary"}
        busy={statusBusy}
        onConfirm={() => void handleStatusChange()}
        onCancel={() => {
          if (!statusBusy) setConfirmTarget(null);
        }}
      />
    </div>
  );
};

export default ManagersTable;
