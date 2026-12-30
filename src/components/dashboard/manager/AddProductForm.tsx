"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PackagePlus, Store } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { ManagerProductsData } from "@/lib/dashboard-types";
import ProductForm, { emptyProductValues } from "./ProductForm";
import {
  ApiErrorState,
  DashboardPageHeader,
  PanelSkeleton,
} from "@/components/dashboard/DashboardStates";

const AddProductForm = () => {
  const [storeName, setStoreName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [savedCount, setSavedCount] = useState(0);

  const loadStore = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<ManagerProductsData>(
        "/dashboard/manager/products",
      );
      setStoreName(data.store.name);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your assigned store.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStore();
  }, [loadStore]);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Store Manager · Products"
        title="Add Product"
        description="Create a new product in your assigned store. It will appear in the shop immediately."
        action={
          <Link
            href="/dashboard/manager/store"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-green-200 bg-white px-4 text-sm font-semibold text-green-700 transition-colors hover:bg-green-50"
          >
            <Store className="h-4 w-4" aria-hidden="true" />
            My Store
          </Link>
        }
      />

      {error ? (
        <ApiErrorState message={error} onRetry={() => void loadStore()} />
      ) : loading || !storeName ? (
        <div className="space-y-4">
          <PanelSkeleton className="h-20" />
          <PanelSkeleton className="h-112" />
        </div>
      ) : (
        <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50/60 px-4 py-3">
            <PackagePlus
              className="mt-0.5 h-5 w-5 shrink-0 text-green-700"
              aria-hidden="true"
            />
            <div className="text-sm text-green-900">
              {savedCount > 0 ? (
                <p className="font-semibold">
                  {savedCount} {savedCount === 1 ? "product" : "products"} saved
                  in this session.{" "}
                  <Link
                    href="/dashboard/manager/store"
                    className="underline underline-offset-2 hover:text-green-700"
                  >
                    View them in My Store
                  </Link>
                  .
                </p>
              ) : (
                <p>
                  Fill in the details below. The store is fixed to{" "}
                  <span className="font-semibold">{storeName}</span>. Image
                  upload is not configured, so provide a public image URL.
                </p>
              )}
            </div>
          </div>

          <ProductForm
            key={formKey}
            mode="create"
            initialValues={emptyProductValues}
            storeName={storeName}
            submitLabel="Add Product"
            onSuccess={() => {
              setSavedCount((count) => count + 1);
              setFormKey((key) => key + 1);
            }}
            onCancel={() => setFormKey((key) => key + 1)}
          />
        </section>
      )}
    </div>
  );
};

export default AddProductForm;
