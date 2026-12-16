"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import type { auth } from "./auth";

/**
 * Better Auth browser client.
 * - `inferAdditionalFields` types `session.user.role`, `isActive`, `phone`.
 * - `jwtClient` adds `authClient.token()` used by `lib/api.ts` to attach
 *   `Authorization: Bearer <jwt>` to Express API requests.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;
