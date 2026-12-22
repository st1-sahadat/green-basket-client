"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import AuthLayout from "@/components/auth/AuthLayout";
import { forgotPassword, type AuthResult } from "@/lib/auth-methods";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<AuthResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Email is required.");
      setResult(null);
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      setResult(null);
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);
    try {
      const response = await forgotPassword({ email: trimmedEmail });
      setResult(response);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your email and we'll send you a link to reset your password."
    >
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
            htmlFor="forgot-email"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Email address
          </label>
          <input
            id="forgot-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "forgot-email-error" : undefined}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-600/20 ${
              error ? "border-red-500" : "border-gray-300"
            }`}
          />
          {error && (
            <p id="forgot-email-error" className="mt-1.5 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="h-11 w-full rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 focus-visible:border-green-600 focus-visible:ring-green-600/30 disabled:opacity-70"
        >
          {loading && <LoaderCircle size={16} className="animate-spin" />}
          {loading ? "Sending..." : "Send Reset Link"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link
          href="/sign-in"
          className="inline-flex items-center gap-1.5 font-medium text-green-600 hover:text-green-700 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
