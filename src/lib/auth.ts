import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db('green-basket');
const baseURL =
  process.env.BETTER_AUTH_URL ||
  process.env.CLIENT_URL ||
  "http://localhost:3000";

export const auth = betterAuth({
  baseURL,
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