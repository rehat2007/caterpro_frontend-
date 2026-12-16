"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, LayoutDashboard, LogOut, ShieldAlert, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { useLogout } from "@/hooks/use-logout";
import { ROLE_HOME } from "@/lib/constants";
import type { UserRole } from "@/types";

/** Custom 403 page: wrong role, or deactivated catering-manager account. */
export function UnauthorizedContent() {
  const searchParams = useSearchParams();
  const deactivated = searchParams.get("reason") === "deactivated";
  const { data: session } = useSession();
  const logout = useLogout();

  const user = session?.user;
  const role = (user?.role ?? "customer") as UserRole;

  return (
    <section className="flex flex-1 items-center justify-center px-4 py-20 sm:px-6">
      <div className="w-full max-w-lg rounded-xl border border-border bg-card px-6 py-10 text-center sm:px-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-destructive">
          {deactivated ? <ShieldX className="size-6" /> : <ShieldAlert className="size-6" />}
        </span>

        <p className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
          {deactivated ? "Account deactivated" : "403 — Access denied"}
        </p>
        <h1 className="mt-2 font-heading text-[1.7rem] leading-tight font-semibold tracking-tight">
          {deactivated ? "Your partner account is inactive" : "You don't have access to this page"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {deactivated
            ? "Your catering manager account has been deactivated by a CaterPro administrator. Your packages are hidden from customers until the account is reactivated. Please contact the CaterPro team for help."
            : "This area is reserved for a different type of CaterPro account. If you think this is a mistake, sign in with the right account or head back to your own dashboard."}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft /> Back to Home
            </Link>
          </Button>

          {user && !deactivated ? (
            <Button asChild>
              <Link href={ROLE_HOME[role]}>
                <LayoutDashboard /> Go to My Dashboard
              </Link>
            </Button>
          ) : null}

          {user ? (
            <Button variant="ghost" onClick={() => logout("/login")}>
              <LogOut /> Sign out
            </Button>
          ) : (
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
