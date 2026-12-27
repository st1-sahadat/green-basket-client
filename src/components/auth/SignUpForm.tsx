"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PasswordInput from "@/components/auth/PasswordInput";
import SocialAuthButtons from "@/components/auth/SocialAuthButtons";
import {
  signUpWithEmail,
  type AuthResult,
  type UserRole,
} from "@/lib/auth-methods";
import { authClient } from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isValidImageUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const getSafeCallbackURL = (callbackURL: string | null): string => {
  if (callbackURL && callbackURL.startsWith("/") && !callbackURL.startsWith("//")) {
    return callbackURL;
  }
  return "/";
};

type FieldErrors = {
  name?: string;
  email?: string;
  image?: string;
  role?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

const getPasswordStrength = (password: string) => {
  if (!password) return { score: 0, label: "" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak" };
  if (score <= 2) return { score: 2, label: "Fair" };
  if (score === 3) return { score: 3, label: "Good" };
  return { score: 4, label: "Strong" };
};

const strengthStyles = [
  "",
  "bg-red-500",
  "bg-amber-500",
  "bg-lime-500",
  "bg-green-600",
];

const SignUpForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [role, setRole] = useState<UserRole>("normal-user");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<AuthResult | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(password);

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Full name is required.";
    }
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (imageUrl.trim() && !isValidImageUrl(imageUrl.trim())) {
      nextErrors.image =
        "Please enter a valid image URL starting with http:// or https://.";
    }
    if (role !== "normal-user" && role !== "store-manager") {
      nextErrors.role = "Please select a valid role.";
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }
    if (!termsAccepted) {
      nextErrors.terms = "You must accept the Terms of Service and Privacy Policy.";
    }
    return nextErrors;
  };
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (loading) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setResult(null);
      return;
    }
    setResult(null);
    setLoading(true);
    const callbackURL = getSafeCallbackURL(searchParams.get("callbackURL"));
    try {
      const response = await signUpWithEmail({
        name: name.trim(),
        email: email.trim(),
        password,
        image: imageUrl.trim() || undefined,
        role,
        callbackURL,
      });
      if (response.success) {
        if (response.requiresEmailVerification) {
          setResult({
            success: true,
            message:
              "Account created. Please check your email to verify your account.",
          });
          return;
        }
        router.push(callbackURL);
        router.refresh();
        return;
      }
      setResult(response);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div>
      {result && (
        <div
          role="alert"
          className={`mb-5 flex items-start gap-2 rounded-lg border px-3.5 py-3 text-sm ${
            result.success
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {result.success ? (
            <CircleCheck size={18} className="mt-0.5 shrink-0" />
          ) : (
            <CircleAlert size={18} className="mt-0.5 shrink-0" />
          )}
          <span>{result.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="signup-name"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Full name
          </label>
          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Jane Doe"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.name && (
            <p id="signup-name-error" className="mt-1.5 text-sm text-red-600">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Email address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 ${
              errors.email ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.email && (
            <p id="signup-email-error" className="mt-1.5 text-sm text-red-600">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-image"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Profile image URL{" "}
            <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            id="signup-image"
            name="image"
            type="url"
            inputMode="url"
            placeholder="https://example.com/avatar.jpg"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            aria-invalid={errors.image ? true : undefined}
            aria-describedby={
              errors.image ? "signup-image-error" : "signup-image-hint"
            }
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 ${
              errors.image ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.image ? (
            <p id="signup-image-error" className="mt-1.5 text-sm text-red-600">
              {errors.image}
            </p>
          ) : (
            <p id="signup-image-hint" className="mt-1.5 text-xs text-gray-500">
              Paste a link to your profile photo.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-role"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Role
          </label>
          <select
            id="signup-role"
            name="role"
            value={role}
            onChange={(event) => setRole(event.target.value as UserRole)}
            aria-invalid={errors.role ? true : undefined}
            aria-describedby={errors.role ? "signup-role-error" : undefined}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 ${
              errors.role ? "border-red-500" : "border-gray-300"
            }`}
          >
            <option value="normal-user">Normal User</option>
            <option value="store-manager">Store Manager</option>
          </select>
          {errors.role && (
            <p id="signup-role-error" className="mt-1.5 text-sm text-red-600">
              {errors.role}
            </p>
          )}
        </div>

        <div>
          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />
          {password && (
            <div className="mt-2" aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 flex-1 rounded-full ${
                      level <= strength.score
                        ? strengthStyles[strength.score]
                        : "bg-gray-200"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Password strength:{" "}
                <span className="font-medium text-gray-700">
                  {strength.label}
                </span>
              </p>
            </div>
          )}
        </div>

        <PasswordInput
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          error={errors.confirmPassword}
        />

        <div>
          <label
            htmlFor="signup-terms"
            className="flex cursor-pointer items-start gap-2 text-sm text-gray-600"
          >
            <input
              id="signup-terms"
              name="terms"
              type="checkbox"
              checked={termsAccepted}
              onChange={(event) => setTermsAccepted(event.target.checked)}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby={errors.terms ? "signup-terms-error" : undefined}
              className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
            />
            <span>
              I agree to the{" "}
              <span className="font-medium text-green-600">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="font-medium text-green-600">Privacy Policy</span>
            </span>
          </label>
          {errors.terms && (
            <p id="signup-terms-error" className="mt-1.5 text-sm text-red-600">
              {errors.terms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 focus-visible:border-green-600 focus-visible:ring-green-600/30 disabled:opacity-70"
        >
          {loading && <LoaderCircle size={16} className="animate-spin" />}
          {loading ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <SocialAuthButtons onResult={setResult} disabled={loading} />

      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-green-600 hover:text-green-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default SignUpForm;
