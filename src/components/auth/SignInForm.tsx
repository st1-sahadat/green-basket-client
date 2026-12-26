"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PasswordInput from "@/components/auth/PasswordInput";
import SocialAuthButtons from "@/components/auth/SocialAuthButtons";
import { signInWithEmail, type AuthResult } from "@/lib/auth-methods";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const getSafeCallbackURL = (callbackURL: string | null): string => {
  if (
    callbackURL &&
    callbackURL.startsWith("/") &&
    !callbackURL.startsWith("//") &&
    !callbackURL.includes("\\")
  ) {
    return callbackURL;
  }
  return "/";
};

type FieldErrors = {
  email?: string;
  password?: string;
};

const SignInForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [result, setResult] = useState<AuthResult | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): FieldErrors => {
    const nextErrors: FieldErrors = {};

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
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
    const callbackURL = getSafeCallbackURL(
      searchParams.get("callbackUrl") ?? searchParams.get("callbackURL"),
    );
    try {
      const response = await signInWithEmail({
        email: email.trim(),
        password,
        rememberMe,
        callbackURL,
      });

      if (response.success) {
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
            htmlFor="signin-email"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Email address
          </label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "signin-email-error" : undefined}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 ${
              errors.email ? "border-red-500" : "border-gray-300"
            }`}
          />
          {errors.email && (
            <p id="signin-email-error" className="mt-1.5 text-sm text-red-600">
              {errors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="signin-password"
          name="password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="remember-me"
            className="flex cursor-pointer items-center gap-2 text-sm text-gray-600"
          >
            <input
              id="remember-me"
              name="rememberMe"
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-gray-300 accent-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600/30"
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-green-600 hover:text-green-700 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 focus-visible:border-green-600 focus-visible:ring-green-600/30 disabled:opacity-70"
        >
          {loading && <LoaderCircle size={16} className="animate-spin" />}
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      <SocialAuthButtons onResult={setResult} disabled={loading} />

      <p className="mt-6 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-green-600 hover:text-green-700 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </div>
  );
};

export default SignInForm;
