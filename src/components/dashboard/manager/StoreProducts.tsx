"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ImageIcon,
  Package,
  PackagePlus,
  Pencil,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { apiRequest } from "@/lib/api";
import type { ManagerProductsData } from "@/lib/dashboard-types";
import type { IProduct } from "@/lib/type";
import { formatBDT, getEffectivePrice } from "@/lib/product";
import ProductForm, {
  emptyProductValues,
  productToFormValues,
} from "./ProductForm";
import {
  ApiErrorState,
  ConfirmDialog,
  DashboardPageHeader,
  EmptyState,
  Spinner,
  StatusBadge,
  TableSkeleton,
} from "@/components/dashboard/DashboardStates";

const getStockTone = (product: IProduct): string => {
  const stock = Number(product.stock ?? 0);
  if (stock <= 0 || product.inStock === false) return "text-red-600";
  if (stock <= 5) return "text-amber-600";
  return "text-gray-900";
};

const StoreProducts = () => {
  const [storeName, setStoreName] = useState<string>("");
  const [products, setProducts] = useState<IProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<IProduct | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<IProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    setError(null);
    try {
      const data = await apiRequest<ManagerProductsData>(
        "/dashboard/manager/products",
      );
      setStoreName(data.store.name);
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load your store products.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    void loadProducts();
  }, [loadProducts]);

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await apiRequest(
        `/dashboard/manager/products/${encodeURIComponent(deleteTarget._id)}`,
        { method: "DELETE" },
      );
      toast.add({
        title: "Product deleted",
        description: `${deleteTarget.name} has been removed from ${storeName || "your store"}.`,
        type: "success",
      });
      if (editing?._id === deleteTarget._id) setEditing(null);
      setDeleteTarget(null);
      await loadProducts();
    } catch (err) {
      toast.add({
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Could not delete the product.",
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Store Manager · Inventory"
        title={storeName ? `My Store · ${storeName}` : "My Store"}
        description="Manage every product in your assigned store. Changes go live immediately."
        action={
          <Link
            href="/dashboard/manager/products/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700"
          >
            <PackagePlus className="h-4 w-4" aria-hidden="true" />
            Add Product
          </Link>
        }
      />

      {editing && (
        <section className="rounded-2xl border border-green-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-green-600">
                Edit Product
              </p>
              <h2 className="mt-1 text-xl font-bold text-gray-900">
                {editing.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Close edit form"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition-colors hover:bg-gray-50 hover:text-gray-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <ProductForm
            key={editing._id}
            mode="edit"
            productId={editing._id}
            initialValues={
              editing ? productToFormValues(editing) : emptyProductValues
            }
            storeName={storeName}
            submitLabel="Save Changes"
            onSuccess={() => {
              setEditing(null);
              void loadProducts();
            }}
            onCancel={() => setEditing(null)}
          />
        </section>
      )}

      {error && !loading ? (
        <ApiErrorState
          message={error}
          onRetry={() => {
            setLoading(true);
            void loadProducts();
          }}
        />
      ) : loading ? (
        <TableSkeleton rows={5} columns={6} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No products in your store yet"
          message="Add your first product and it will show up right here and in the shop."
          action={
            <Link
              href="/dashboard/manager/products/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-700"
            >
              <PackagePlus className="h-4 w-4" aria-hidden="true" />
              Add Product
            </Link>
          }
        />
      ) : (
        <>
          <p className="text-sm text-gray-500" aria-live="polite">
            <span className="font-semibold text-gray-800">{products.length}</span>{" "}
            {products.length === 1 ? "product" : "products"} in{" "}
            <span className="font-semibold text-green-700">{storeName}</span>
          </p>

          <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-green-50 text-left text-sm">
                <thead className="bg-green-50/50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">Product</th>
                    <th scope="col" className="px-4 py-3.5">Category</th>
                    <th scope="col" className="px-4 py-3.5">Price</th>
                    <th scope="col" className="px-4 py-3.5">Stock</th>
                    <th scope="col" className="px-4 py-3.5">Status</th>
                    <th scope="col" className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-green-50">
                  {products.map((product) => {
                    const hasDiscount = Number(product.discountPercent) > 0;
                    const stock = Number(product.stock ?? 0);
                    const available =
                      product.inStock !== false && stock > 0;
                    return (
                      <tr key={product._id} className="hover:bg-green-50/30">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-green-100 bg-green-50 text-green-600">
                              {product.image ? (
                                <Image
                                  src={product.image}
                                  alt={product.name}
                                  width={64}
                                  height={64}
                                  unoptimized
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ImageIcon className="h-5 w-5" aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="max-w-56 truncate font-semibold text-gray-900">
                                {product.name}
                              </p>
                              <p className="max-w-56 truncate text-xs text-gray-500">
                                {product.sku || product.storeCode || product._id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700 ring-1 ring-green-600/10">
                            {product.category || "Uncategorized"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5">
                          <span className="font-semibold text-gray-900">
                            {formatBDT(getEffectivePrice(product))}
                          </span>
                          {hasDiscount && (
                            <span className="ml-2 text-xs text-gray-400 line-through">
                              {formatBDT(product.price)}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className={`font-semibold ${getStockTone(product)}`}>
                            {stock}
                          </span>
                          {stock > 0 && stock <= 5 && (
                            <span className="ml-1.5 text-xs font-medium text-amber-600">
                              low
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge
                            status={available ? "in stock" : "out of stock"}
                          />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditing(product);
                                setError(null);
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-green-200 bg-white px-3 text-xs font-semibold text-green-700 transition-colors hover:bg-green-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/40"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(product)}
                              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </button>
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

      {loading && products.length > 0 && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Spinner className="h-4 w-4 text-green-600" />
          Refreshing products...
        </div>
      )}
      {!loading && products.length === 0 && !error && (
        <p className="flex items-center gap-1.5 text-xs text-gray-400">
          <Package className="h-3.5 w-3.5" aria-hidden="true" />
          Products are scoped to your assigned store by the backend.
        </p>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete product?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed from ${storeName || "your store"} and the shop. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Product"
        tone="danger"
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
};

export default StoreProducts;
