import { Suspense } from "react";
import AuthLayout from "@/components/auth/AuthLayout";
import SignUpForm from "@/components/auth/SignUpForm";

const SignUpPage = () => {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join GreenBasket for fresh groceries delivered fast"
    >
      <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-gray-50" />}>
        <SignUpForm />
      </Suspense>
    </AuthLayout>
  );
};

export default SignUpPage;
