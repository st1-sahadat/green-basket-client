"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  signInWithFacebook,
  signInWithGithub,
  signInWithGoogle,
  type AuthResult,
} from "@/lib/auth-methods";

type Provider = "google" | "facebook" | "github";

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29A7.2 7.2 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.47 3.77 1.29 5.38l3.98-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      fill="#1877F2"
      d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07Z"
    />
  </svg>
);

const GithubIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      fill="#181717"
      d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.11-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.65 1.66.24 2.88.12 3.18.77.84 1.23 1.91 1.23 3.22 0 4.61-2.81 5.63-5.49 5.92.43.37.82 1.11.82 2.23v3.3c0 .32.21.7.82.58A12 12 0 0 0 12 .3Z"
    />
  </svg>
);

const providers: {
  id: Provider;
  name: string;
  icon: React.ReactNode;
  action: () => Promise<AuthResult>;
  configured: boolean;
}[] = [
  {
    id: "google",
    name: "Google",
    icon: <GoogleIcon />,
    action: signInWithGoogle,
    // Google is configured in src/lib/auth.ts via GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET.
    configured: true,
  },
  {
    id: "facebook",
    name: "Facebook",
    icon: <FacebookIcon />,
    action: signInWithFacebook,
    configured: false,
  },
  {
    id: "github",
    name: "GitHub",
    icon: <GithubIcon />,
    action: signInWithGithub,
    configured: false,
  },
];

type SocialAuthButtonsProps = {
  onResult: (result: AuthResult) => void;
  disabled?: boolean;
};

const SocialAuthButtons = ({ onResult, disabled = false }: SocialAuthButtonsProps) => {
  const [activeProvider, setActiveProvider] = useState<Provider | null>(null);

  const handleClick = async (provider: (typeof providers)[number]) => {
    if (!provider.configured || activeProvider || disabled) return;
    setActiveProvider(provider.id);
    const result = await provider.action();
    setActiveProvider(null);
    onResult(result);
  };

  const isBusy = activeProvider !== null;

  return (
    <div>
      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-gray-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
          or continue with
        </span>
        <span className="h-px flex-1 bg-gray-200" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {providers.map((provider) => (
          <span
            key={provider.id}
            title={provider.configured ? undefined : "Coming soon"}
            className="block"
          >
            <Button
              type="button"
              variant="outline"
              disabled={disabled || isBusy || !provider.configured}
              onClick={() => handleClick(provider)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900 focus-visible:border-green-600 focus-visible:ring-green-600/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {activeProvider === provider.id ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                provider.icon
              )}
              {provider.name}
            </Button>
          </span>
        ))}
      </div>
    </div>
  );
};

export default SocialAuthButtons;
