import AuthLayout from "@/components/auth/AuthLayout";
import SignUpForm from "@/components/auth/SignUpForm";

const SignUpPage = () => {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join GreenBasket for fresh groceries delivered fast"
    >
      <SignUpForm />
    </AuthLayout>
  );
};

export default SignUpPage;
