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
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-20 sm:px-6">
      <div className="pattern-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="pointer-events-none absolute -top-20 right-1/4 size-72 rounded-full bg-saffron/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full bg-paprika/10 blur-3xl" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-12 text-center shadow-warm-sm sm:px-10">
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-paprika via-saffron to-sage" />
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-destructive ring-1 ring-red-200">
          {deactivated ? <ShieldX className="size-8" /> : <ShieldAlert className="size-8" />}
        </span>

        <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-paprika uppercase">
          {deactivated ? "Account deactivated" : "403 — Access denied"}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight">
          {deactivated ? "Your partner account is inactive" : "You don't have access to this page"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {deactivated
            ? "Your catering manager account has been deactivated by a CaterPro administrator. Your packages are hidden from customers until the account is reactivated. Please contact the CaterPro team for help."
            : "This area is reserved for a different type of CaterPro account. If you think this is a mistake, sign in with the right account or head back to your own dashboard."}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="outline" className="h-10 px-5">
            <Link href="/">
              <ArrowLeft /> Back to Home
            </Link>
          </Button>

          {user && !deactivated ? (
            <Button asChild className="h-10 px-5">
              <Link href={ROLE_HOME[role]}>
                <LayoutDashboard /> Go to My Dashboard
              </Link>
            </Button>
          ) : null}

          {user ? (
            <Button variant="ghost" className="h-10 px-5" onClick={() => logout("/login")}>
              <LogOut /> Sign out
            </Button>
          ) : (
            <Button asChild className="h-10 px-5">
              <Link href="/login">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
