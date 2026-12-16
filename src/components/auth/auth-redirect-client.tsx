"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { authClient } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { ROLE_HOME } from "@/lib/constants";
import { safeNextPath } from "@/lib/app-user";
import type { UserRole } from "@/types";

/**
 * Landing point after Google OAuth: reads the Better Auth session and sends the
 * user to `?next=` (if safe) or to the dashboard that matches their role.
 */
export function AuthRedirectClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));

  useEffect(() => {
    let cancelled = false;

    async function route() {
      try {
        const { data, error } = await authClient.getSession();
        if (cancelled) return;

        if (error || !data?.user) {
          router.replace("/login");
          return;
        }

        clearTokenCache();
        const role = ((data.user as { role?: string }).role ?? "customer") as UserRole;
        toast.success("Signed in successfully.");
        router.replace(next ?? ROLE_HOME[role] ?? "/");
        router.refresh();
      } catch {
        if (!cancelled) router.replace("/login");
      }
    }

    route();
    return () => {
      cancelled = true;
    };
  }, [next, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-center">
      <BrandLogo />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-saffron" />
        Signing you in…
      </div>
    </div>
  );
}
