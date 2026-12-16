import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

/**
 * Better Auth server instance (runs inside Next.js at /api/auth/*).
 *
 * - Shares the MongoDB database with the Express backend (`caterpro`).
 * - `role` and `isActive` use `input: false`, so clients can NEVER set them
 *   during sign-up / update-user. They can only be changed server-side
 *   (Admin APIs in Express).
 * - The `jwt` plugin exposes `/api/auth/token` (for the client) and
 *   `/api/auth/jwks` (for the Express backend to verify tokens).
 */

const mongoUri = process.env.MONGODB_URI;
if (!mongoUri) {
  throw new Error(
    "MONGODB_URI is missing. Add it to frontend/.env.local (see .env.example)."
  );
}

const globalForAuth = globalThis as unknown as {
  _caterproMongoClient?: MongoClient;
};

const mongoClient = globalForAuth._caterproMongoClient ?? new MongoClient(mongoUri);
if (process.env.NODE_ENV !== "production") {
  globalForAuth._caterproMongoClient = mongoClient;
}

const db = mongoClient.db(process.env.MONGODB_DB_NAME ?? "caterpro");

const baseURL =
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "http://localhost:3000";

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, { client: mongoClient }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "customer",
        input: false,
      },
      isActive: {
        type: "boolean",
        defaultValue: true,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },
  trustedOrigins: [baseURL],
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "customer",
        }),
      },
    }),
    // Must be the last plugin: lets server actions / route handlers set cookies.
    nextCookies(),
  ],
});

export type AuthSession = typeof auth.$Infer.Session;
