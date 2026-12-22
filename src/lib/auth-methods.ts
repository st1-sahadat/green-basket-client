export type AuthResult = {
  success: boolean;
  message: string;
};

export type SignInWithEmailInput = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export type SignUpWithEmailInput = {
  name: string;
  email: string;
  password: string;
};

export type ForgotPasswordInput = {
  email: string;
};

export type SendVerificationEmailInput = {
  email: string;
};

const NOT_CONNECTED: AuthResult = {
  success: false,
  message: "Authentication is not connected yet.",
};

export async function signInWithEmail(
  input: SignInWithEmailInput,
): Promise<AuthResult> {
  void input;
  // TODO: Replace with Better Auth signIn.email({ email, password, rememberMe }).
  return NOT_CONNECTED;
}

export async function signUpWithEmail(
  input: SignUpWithEmailInput,
): Promise<AuthResult> {
  void input;
  // TODO: Replace with Better Auth signUp.email({ name, email, password }).
  return NOT_CONNECTED;
}

export async function signInWithGoogle(): Promise<AuthResult> {
  // TODO: Replace with Better Auth signIn.social({ provider: "google" }).
  return NOT_CONNECTED;
}

export async function signInWithFacebook(): Promise<AuthResult> {
  // TODO: Replace with Better Auth signIn.social({ provider: "facebook" }).
  return NOT_CONNECTED;
}

export async function signInWithGithub(): Promise<AuthResult> {
  // TODO: Replace with Better Auth signIn.social({ provider: "github" }).
  return NOT_CONNECTED;
}

export async function forgotPassword(
  input: ForgotPasswordInput,
): Promise<AuthResult> {
  void input;
  // TODO: Replace with Better Auth requestPasswordReset({ email }).
  return NOT_CONNECTED;
}

export async function sendVerificationEmail(
  input: SendVerificationEmailInput,
): Promise<AuthResult> {
  void input;
  // TODO: Replace with Better Auth sendVerificationEmail({ email }).
  return NOT_CONNECTED;
}

export async function signOut(): Promise<AuthResult> {
  // TODO: Replace with Better Auth signOut().
  return NOT_CONNECTED;
}
