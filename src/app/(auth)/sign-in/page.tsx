import { Suspense } from "react";
import AuthLayout from "@/components/auth/AuthLayout";
import SignInForm from "@/components/auth/SignInForm";

const SignInPage = () => {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your GreenBasket account"
    >
      <Suspense fallback={<div className="h-72 animate-pulse rounded-lg bg-gray-50" />}>
        <SignInForm />
      </Suspense>
    </AuthLayout>
  );
};

export default SignInPage;
