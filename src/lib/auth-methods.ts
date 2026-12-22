import { authClient } from "@/lib/auth-client";

export type AuthResult = {
  success: boolean;
  message: string;
  requiresEmailVerification?: boolean;
};

export type SignInWithEmailInput = {
  email: string;
  password: string;
  rememberMe: boolean;
  callbackURL?: string;
};

export type UserRole = "normal-user" | "store-manager";

export type SignUpWithEmailInput = {
  name: string;
  email: string;
  password: string;
  image?: string;
  role: UserRole;
  callbackURL?: string;
};

export type ForgotPasswordInput = {
  email: string;
};

export type SendVerificationEmailInput = {
  email: string;
  callbackURL?: string;
};
type BetterAuthErrorLike = {
  message?: unknown;
};

const getErrorMessage = (error: unknown): string => {
  if (error && typeof error === "object") {
    const message = (error as BetterAuthErrorLike).message;
    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
};

export async function signInWithEmail(
  input: SignInWithEmailInput,
): Promise<AuthResult> {
  try {
    const { error } = await authClient.signIn.email({
      email: input.email,
      password: input.password,
      rememberMe: input.rememberMe,
      callbackURL: input.callbackURL ?? "/",
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return { success: true, message: "Signed in successfully." };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function signUpWithEmail(
  input: SignUpWithEmailInput,
): Promise<AuthResult> {
  try {
    const { data, error } = await authClient.signUp.email({
      name: input.name,
      email: input.email,
      password: input.password,
      image: input.image,
      role: input.role,
      callbackURL: input.callbackURL ?? "/",
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    // Better Auth returns a null token when email verification is required.
    if (data?.token === null) {
      return {
        success: true,
        requiresEmailVerification: true,
        message:
          "Account created. Please check your email to verify your account.",
      };
    }

    return {
      success: true,
      requiresEmailVerification: false,
      message: "Account created successfully.",
    };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function signInWithGoogle(
  callbackURL = "/",
): Promise<AuthResult> {
  try {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return { success: true, message: "Signed in successfully." };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function signInWithFacebook(
  callbackURL = "/",
): Promise<AuthResult> {
  try {
    const { error } = await authClient.signIn.social({
      provider: "facebook",
      callbackURL,
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return { success: true, message: "Signed in successfully." };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function signInWithGithub(
  callbackURL = "/",
): Promise<AuthResult> {
  try {
    const { error } = await authClient.signIn.social({
      provider: "github",
      callbackURL,
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return { success: true, message: "Signed in successfully." };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function forgotPassword(
  input: ForgotPasswordInput,
): Promise<AuthResult> {
  try {
    const { error } = await authClient.requestPasswordReset({
      email: input.email,
      redirectTo: "/reset-password",
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return {
      success: true,
      message:
        "If an account exists for that email, a password reset link has been sent.",
    };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function sendVerificationEmail(
  input: SendVerificationEmailInput,
): Promise<AuthResult> {
  try {
    const { error } = await authClient.sendVerificationEmail({
      email: input.email,
      callbackURL: input.callbackURL ?? "/",
    });

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return { success: true, message: "Verification email sent." };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}

export async function signOut(): Promise<AuthResult> {
  try {
    const { error } = await authClient.signOut();

    if (error) {
      return { success: false, message: getErrorMessage(error) };
    }

    return { success: true, message: "Signed out successfully." };
  } catch (error) {
    return { success: false, message: getErrorMessage(error) };
  }
}
