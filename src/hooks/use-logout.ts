"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";

/**
 * Returns a `logout()` function that ends the Better Auth session, wipes the
 * cached JWT used for Express calls, shows a toast and refreshes the router.
 */
export function useLogout() {
  const router = useRouter();

  return async function logout(redirectTo = "/") {
    try {
      await authClient.signOut();
    } catch {
      // Even if the network call fails, clear local state below.
    }
    clearTokenCache();
    toast.success("You have been signed out.");
    router.push(redirectTo);
    router.refresh();
  };
}
