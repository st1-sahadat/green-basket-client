import AuthLayout from "@/components/auth/AuthLayout";
import SignInForm from "@/components/auth/SignInForm";

const SignInPage = () => {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your GreenBasket account"
    >
      <SignInForm />
    </AuthLayout>
  );
};

export default SignInPage;
