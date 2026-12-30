"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Mail, Save, ShieldCheck, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "@/components/ui/toast";
import { ApiErrorState, Spinner } from "@/components/dashboard/DashboardStates";
import { apiRequest } from "@/lib/api";
import type { ProfileData } from "@/lib/dashboard-types";
import { roleLabel } from "@/lib/roles";

interface ProfileFormProps {
  user: {
    id: string;
    name: string;
    email: string;
    image: string;
    role: string;
  };
}

const getInitials = (name?: string | null, email?: string | null) => {
  const source = name?.trim() || email?.trim() || "";
  if (!source) return "U";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const isValidHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const ProfileForm = ({ user }: ProfileFormProps) => {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [image, setImage] = useState(user.image);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    image?: string;
  }>({});

  const validate = () => {
    const next: { name?: string; image?: string } = {};
    if (!name.trim()) next.name = "Name is required.";
    else if (name.trim().length > 80) {
      next.name = "Name must be 80 characters or fewer.";
    }
    if (image.trim() && !isValidHttpUrl(image.trim())) {
      next.image = "Image must be a valid http(s) URL.";
    }
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setError(null);

    const nextErrors = validate();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const updated = await apiRequest<ProfileData>("/dashboard/profile", {
        method: "PATCH",
        body: { name: name.trim(), image: image.trim() },
      });
      setName(updated.name);
      setImage(updated.image);
      toast.add({
        title: "Profile updated",
        description: "Your personal information has been saved.",
        type: "success",
      });
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not update your profile.";
      setError(message);
      toast.add({ title: "Update failed", description: message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-6 lg:grid-cols-[320px_1fr] lg:items-start"
    >
      <aside className="rounded-2xl border border-green-100 bg-white p-6 text-center shadow-sm">
        <Avatar size="lg" className="mx-auto h-20 w-20">
          {image.trim() && isValidHttpUrl(image.trim()) && (
            <AvatarImage src={image.trim()} alt={name || user.email} />
          )}
          <AvatarFallback className="bg-green-100 text-xl text-green-700">
            {getInitials(name, user.email)}
          </AvatarFallback>
        </Avatar>
        <h2 className="mt-4 truncate text-lg font-bold text-gray-900">
          {name.trim() || "Your profile"}
        </h2>
        <p className="mt-0.5 truncate text-sm text-gray-500">{user.email}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 ring-1 ring-green-600/10">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {roleLabel(user.role)}
        </span>
      </aside>

      <section className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
          <UserRound className="h-5 w-5 text-green-600" aria-hidden="true" />
          Personal Information
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Update your name and profile image. Your role and email are managed by
          GreenBasket.
        </p>

        {error && (
          <div className="mt-5">
            <ApiErrorState message={error} title="Could not save changes." />
          </div>
        )}

        <div className="mt-6 grid gap-5">
          <div>
            <label
              htmlFor="profile-name"
              className="block text-sm font-medium text-gray-700"
            >
              Full name
            </label>
            <input
              id="profile-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "profile-name-error" : undefined}
              className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-gray-900 outline-none transition-colors focus:ring-2 ${
                fieldErrors.name
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-gray-200 focus:border-green-500 focus:ring-green-200"
              }`}
            />
            {fieldErrors.name && (
              <p id="profile-name-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-sm font-medium text-gray-700"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                aria-hidden="true"
              />
              <input
                id="profile-email"
                type="email"
                value={user.email}
                readOnly
                aria-readonly="true"
                className="mt-1.5 h-11 w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3.5 pl-9 text-sm text-gray-500 outline-none"
              />
            </div>
            <p className="mt-1.5 text-xs text-gray-500">
              Email is used for sign-in and cannot be changed here.
            </p>
          </div>

          <div>
            <label
              htmlFor="profile-image"
              className="block text-sm font-medium text-gray-700"
            >
              Profile image URL
            </label>
            <input
              id="profile-image"
              name="image"
              type="url"
              inputMode="url"
              autoComplete="photo"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://example.com/avatar.jpg"
              aria-invalid={Boolean(fieldErrors.image)}
              aria-describedby={fieldErrors.image ? "profile-image-error" : "profile-image-hint"}
              className={`mt-1.5 h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:ring-2 ${
                fieldErrors.image
                  ? "border-red-300 focus:border-red-500 focus:ring-red-200"
                  : "border-gray-200 focus:border-green-500 focus:ring-green-200"
              }`}
            />
            {fieldErrors.image ? (
              <p id="profile-image-error" role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {fieldErrors.image}
              </p>
            ) : (
              <p id="profile-image-hint" className="mt-1.5 text-xs text-gray-500">
                Leave empty to use your initials.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 border-t border-green-100 pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-green-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Spinner /> : <Save className="h-4 w-4" aria-hidden="true" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => {
              setName(user.name);
              setImage(user.image);
              setFieldErrors({});
              setError(null);
            }}
            disabled={saving}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-60"
          >
            Reset
          </button>
        </div>
      </section>
    </form>
  );
};

export default ProfileForm;
