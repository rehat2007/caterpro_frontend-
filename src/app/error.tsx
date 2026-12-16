"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Global error boundary — catches unexpected runtime errors in pages
 * and shows a friendly message with recovery options instead of a crash screen.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CaterPro] Unexpected page error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-lg border border-destructive/15 bg-red-50 text-destructive">
        <AlertTriangle className="size-6" />
      </span>
      <p className="mt-6 text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
        Something went wrong
      </p>
      <h1 className="mt-2 font-heading text-[1.9rem] leading-tight font-semibold tracking-tight sm:text-[2.2rem]">
        We couldn&apos;t prepare this page
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
        An unexpected error occurred while loading this page. Please try again — if the problem
        continues, head back to the homepage.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
        <Button onClick={reset}>
          <RotateCw /> Try again
        </Button>
        <Button asChild variant="outline">
          <Link href="/">
            <Home /> Back to Home
          </Link>
        </Button>
      </div>
    </div>
  );
}
