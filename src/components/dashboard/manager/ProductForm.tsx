"use client";

import { useState, type FormEvent } from "react";
import { ImageIcon, PackagePlus, Save } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/dashboard/DashboardStates";
import { apiRequest } from "@/lib/api";
import type { IProduct } from "@/lib/type";
import { formatBDT } from "@/lib/product";

export const PRODUCT_CATEGORIES = ["Fruits", "Cosmetics", "Monohori"] as const;

export interface ProductFormValues {
  name: string;
  category: string;
  description: string;
  price: string;
  unit: string;
  discountPrice: string;
  stock: string;
  image: string;
}

export const emptyProductValues: ProductFormValues = {
  name: "",
  category: "",
  description: "",
  price: "",
  unit: "",
  discountPrice: "",
  stock: "",
  image: "",
};

export const productToFormValues = (product: IProduct): ProductFormValues => ({
  name: product.name ?? "",
  category: product.category ?? "",
  description: product.description ?? "",
  price: String(product.price ?? ""),
  unit: product.unit ?? "",
  discountPrice:
    Number(product.discountPercent) > 0 ? String(product.discountPrice ?? "") : "",
  stock: String(product.stock ?? ""),
  image: product.image ?? "",
});

export const buildProductPayload = (values: ProductFormValues) => ({
  name: values.name.trim(),
  category: values.category,
  description: values.description.trim(),
  price: Number(values.price),
  unit: values.unit.trim(),
  discountPrice:
    values.discountPrice.trim() === "" ? undefined : Number(values.discountPrice),
  stock: Number(values.stock),
  image: values.image.trim(),
});

type FieldErrors = Partial<Record<keyof ProductFormValues, string>>;

const isValidHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const inputClass = (hasError: boolean) =>
  `mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-200"
      : "border-gray-200 focus:border-green-500 focus:ring-green-200"
  }`;

const textareaClass = (hasError: boolean) =>
  `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-200"
      : "border-gray-200 focus:border-green-500 focus:ring-green-200"
  }`;

interface ProductFormProps {
  mode: "create" | "edit";
  productId?: string;
  initialValues: ProductFormValues;
  storeName: string;
  onSuccess: (product: IProduct) => void;
  onCancel?: () => void;
  submitLabel?: string;
}

const validate = (values: ProductFormValues): FieldErrors => {
  const errors: FieldErrors = {};

  if (!values.name.trim()) errors.name = "Product name is required.";
  else if (values.name.trim().length > 120) {
    errors.name = "Product name must be 120 characters or fewer.";
  }

  if (!values.category) errors.category = "Please choose a category.";
  if (!values.description.trim()) errors.description = "Description is required.";
  if (!values.unit.trim()) errors.unit = "Unit is required (for example kg or pcs).";

  const price = Number(values.price);
  if (values.price.trim() === "" || !Number.isFinite(price) || price <= 0) {
    errors.price = "Price must be greater than zero.";
  }

  if (values.discountPrice.trim() !== "") {
    const discountPrice = Number(values.discountPrice);
    if (!Number.isFinite(discountPrice) || discountPrice < 0) {
      errors.discountPrice = "Discounted price must be zero or more.";
    } else if (Number.isFinite(price) && price > 0 && discountPrice > price) {
      errors.discountPrice = "Discounted price cannot be higher than the regular price.";
    }
  }

  const stock = Number(values.stock);
  if (
    values.stock.trim() === "" ||
    !Number.isFinite(stock) ||
    stock < 0 ||
    !Number.isInteger(stock)
  ) {
    errors.stock = "Stock must be a whole number of zero or more.";
  }

  if (!values.image.trim()) errors.image = "Image URL is required.";
  else if (!isValidHttpUrl(values.image.trim())) {
    errors.image = "Image must be a valid http(s) URL.";
  }

  return errors;
};

const ProductForm = ({
  mode,
  productId,
  initialValues,
  storeName,
  onSuccess,
  onCancel,
  submitLabel,
}: ProductFormProps) => {
  const [values, setValues] = useState<ProductFormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: keyof ProductFormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (mode === "edit" && !productId) {
      setSubmitError("Missing product id.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildProductPayload(values);
      const product =
        mode === "edit"
          ? await apiRequest<IProduct>(
              `/dashboard/manager/products/${encodeURIComponent(productId as string)}`,
              { method: "PATCH", body: payload },
            )
          : await apiRequest<IProduct>("/dashboard/manager/products", {
              method: "POST",
              body: payload,
            });

      toast.add({
        title: mode === "edit" ? "Product updated" : "Product added",
        description: `${product.name} has been saved for ${storeName}.`,
        type: "success",
      });
      onSuccess(product);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save the product.";
      setSubmitError(message);
      toast.add({ title: "Save failed", description: message, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const errorText = (field: keyof ProductFormValues, id: string) =>
    errors[field] ? (
      <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
        {errors[field]}
      </p>
    ) : null;

  const previewImage =
    values.image.trim() && isValidHttpUrl(values.image.trim())
      ? values.image.trim()
      : "";

  const priceNumber = Number(values.price);
  const discountNumber = Number(values.discountPrice);
  const previewPrice =
    Number.isFinite(priceNumber) && priceNumber > 0
      ? Number.isFinite(discountNumber) &&
        values.discountPrice.trim() !== "" &&
        discountNumber >= 0 &&
        discountNumber < priceNumber
        ? discountNumber
        : priceNumber
      : null;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="product-store" className="block text-sm font-medium text-gray-700">
            Store
          </label>
          <input
            id="product-store"
            type="text"
            value={storeName}
            readOnly
            aria-readonly="true"
            className="mt-1.5 h-11 w-full cursor-not-allowed rounded-lg border border-green-100 bg-green-50/60 px-3.5 text-sm font-medium text-green-800 outline-none"
          />
          <p className="mt-1.5 text-xs text-gray-500">
            Products are always added to your assigned store.
          </p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="product-name" className="block text-sm font-medium text-gray-700">
            Product name <span className="text-red-500">*</span>
          </label>
          <input
            id="product-name"
            name="name"
            type="text"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="e.g. Fresh Green Apples"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "product-name-error" : undefined}
            className={inputClass(Boolean(errors.name))}
          />
          {errorText("name", "product-name-error")}
        </div>

        <div>
          <label htmlFor="product-category" className="block text-sm font-medium text-gray-700">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            id="product-category"
            name="category"
            value={values.category}
            onChange={(event) => updateField("category", event.target.value)}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "product-category-error" : undefined}
            className={inputClass(Boolean(errors.category))}
          >
            <option value="">Select category</option>
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errorText("category", "product-category-error")}
        </div>

        <div>
          <label htmlFor="product-unit" className="block text-sm font-medium text-gray-700">
            Unit <span className="text-red-500">*</span>
          </label>
          <input
            id="product-unit"
            name="unit"
            type="text"
            list="product-unit-options"
            value={values.unit}
            onChange={(event) => updateField("unit", event.target.value)}
            placeholder="kg, pcs, litre..."
            aria-invalid={Boolean(errors.unit)}
            aria-describedby={errors.unit ? "product-unit-error" : undefined}
            className={inputClass(Boolean(errors.unit))}
          />
          <datalist id="product-unit-options">
            <option value="kg" />
            <option value="gm" />
            <option value="pcs" />
            <option value="litre" />
            <option value="ml" />
            <option value="pack" />
            <option value="dozen" />
            <option value="bottle" />
          </datalist>
          {errorText("unit", "product-unit-error")}
        </div>

        <div>
          <label htmlFor="product-price" className="block text-sm font-medium text-gray-700">
            Regular price (BDT) <span className="text-red-500">*</span>
          </label>
          <input
            id="product-price"
            name="price"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={values.price}
            onChange={(event) => updateField("price", event.target.value)}
            placeholder="120"
            aria-invalid={Boolean(errors.price)}
            aria-describedby={errors.price ? "product-price-error" : undefined}
            className={inputClass(Boolean(errors.price))}
          />
          {errorText("price", "product-price-error")}
        </div>

        <div>
          <label htmlFor="product-discount" className="block text-sm font-medium text-gray-700">
            Discounted price (BDT)
          </label>
          <input
            id="product-discount"
            name="discountPrice"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={values.discountPrice}
            onChange={(event) => updateField("discountPrice", event.target.value)}
            placeholder="Optional"
            aria-invalid={Boolean(errors.discountPrice)}
            aria-describedby={
              errors.discountPrice ? "product-discount-error" : "product-discount-hint"
            }
            className={inputClass(Boolean(errors.discountPrice))}
          />
          {errors.discountPrice ? (
            errorText("discountPrice", "product-discount-error")
          ) : (
            <p id="product-discount-hint" className="mt-1.5 text-xs text-gray-500">
              Leave blank for no discount.
              {previewPrice !== null && (
                <>
                  {" "}
                  Customer pays{" "}
                  <span className="font-semibold text-green-700">
                    {formatBDT(previewPrice)}
                  </span>
                  .
                </>
              )}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="product-stock" className="block text-sm font-medium text-gray-700">
            Stock <span className="text-red-500">*</span>
          </label>
          <input
            id="product-stock"
            name="stock"
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            value={values.stock}
            onChange={(event) => updateField("stock", event.target.value)}
            placeholder="25"
            aria-invalid={Boolean(errors.stock)}
            aria-describedby={
              errors.stock ? "product-stock-error" : "product-stock-hint"
            }
            className={inputClass(Boolean(errors.stock))}
          />
          {errors.stock ? (
            errorText("stock", "product-stock-error")
          ) : (
            <p id="product-stock-hint" className="mt-1.5 text-xs text-gray-500">
              Stock 0 marks the product as out of stock.
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="product-image" className="block text-sm font-medium text-gray-700">
            Image URL <span className="text-red-500">*</span>
          </label>
          <div className="flex items-start gap-3">
            <span className="mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-green-100 bg-green-50 text-green-600">
              {previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewImage}
                  alt="Product preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <input
                id="product-image"
                name="image"
                type="url"
                inputMode="url"
                value={values.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://example.com/product.jpg"
                aria-invalid={Boolean(errors.image)}
                aria-describedby={
                  errors.image ? "product-image-error" : "product-image-hint"
                }
                className={inputClass(Boolean(errors.image))}
              />
              {errors.image ? (
                errorText("image", "product-image-error")
              ) : (
                <p id="product-image-hint" className="mt-1.5 text-xs text-gray-500">
                  No upload service is configured in this project, so paste a
                  public image URL.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="product-description" className="block text-sm font-medium text-gray-700">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="product-description"
            name="description"
            rows={4}
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="Describe the product, freshness, weight, and benefits..."
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "product-description-error" : undefined
            }
            className={textareaClass(Boolean(errors.description))}
          />
          {errorText("description", "product-description-error")}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-green-100 pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Spinner />
              Saving...
            </>
          ) : (
            <>
              {mode === "edit" ? (
                <Save className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PackagePlus className="h-4 w-4" aria-hidden="true" />
              )}
              {submitLabel ?? (mode === "edit" ? "Save Changes" : "Add Product")}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
