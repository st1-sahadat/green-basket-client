import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db('green-basket');
const withProtocol = (value: string) =>
  /^https?:\/\//i.test(value) ? value : `https://${value}`;

const toOrigin = (value?: string) => {
  if (!value) return undefined;
  try {
    return new URL(withProtocol(value)).origin;
  } catch {
    return undefined;
  }
};

const isLocalOrigin = (origin: string) => {
  const hostname = new URL(origin).hostname;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
};

const explicitOrigin =
  toOrigin(process.env.BETTER_AUTH_URL) ?? toOrigin(process.env.CLIENT_URL);
const configuredOrigin = explicitOrigin ?? "http://localhost:3000";
const vercelDeploymentOrigin = toOrigin(process.env.VERCEL_URL);
const vercelProductionOrigin = toOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL);
const isVercelDeployment =
  (process.env.VERCEL === "1" ||
    Boolean(vercelDeploymentOrigin || vercelProductionOrigin)) &&
  process.env.VERCEL_ENV !== "development";

// On Vercel, use the deployment/production URL instead of the local .env value.
const publicOrigin =
  explicitOrigin && !isLocalOrigin(explicitOrigin)
    ? explicitOrigin
    : vercelProductionOrigin ?? vercelDeploymentOrigin ?? configuredOrigin;

const vercelAllowedHosts = new Set<string>();
if (isVercelDeployment) {
  for (const origin of [
    vercelDeploymentOrigin,
    vercelProductionOrigin,
    explicitOrigin && !isLocalOrigin(explicitOrigin) ? explicitOrigin : undefined,
  ]) {
    if (origin) vercelAllowedHosts.add(new URL(origin).host);
  }

  // Allow Vercel preview/branch aliases for this project.
  for (const origin of [vercelProductionOrigin, vercelDeploymentOrigin]) {
    if (!origin) continue;
    const hostname = new URL(origin).hostname;
    if (hostname.endsWith(".vercel.app")) {
      const label = hostname.slice(0, -".vercel.app".length);
      if (origin === vercelProductionOrigin) {
        vercelAllowedHosts.add(`${label}-*.vercel.app`);
      }
    }
  }

  if (vercelAllowedHosts.size === 0) {
    vercelAllowedHosts.add("*.vercel.app");
  }
}

const baseURL = publicOrigin;

export const auth = betterAuth({
  baseURL: isVercelDeployment
    ? {
        allowedHosts: [...vercelAllowedHosts],
        fallback: publicOrigin,
        protocol: "https" as const,
      }
    : configuredOrigin,
  database: mongodbAdapter(db, {
    client,
  }),
  //...other options
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "normal-user",
        input: true,
        validator: {
          input: {
            "~standard": {
              version: 1,
              vendor: "green-basket",
              validate(value) {
                if (value === "normal-user" || value === "store-manager") {
                  return { value };
                }
                return {
                  issues: [
                    { message: "Role must be normal-user or store-manager." },
                  ],
                };
              },
            },
          },
        },
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "7d",
      },
    }),
  ],
  session: {
    cookieCache: {
      enabled:true,
      strategy: 'jwt',
      maxAge: 7*24*60*60
    }
  }
});