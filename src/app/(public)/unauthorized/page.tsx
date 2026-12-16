import { Suspense } from "react";
import type { Metadata } from "next";
import { UnauthorizedContent } from "@/components/shared/unauthorized-content";
import { Spinner } from "@/components/shared/spinner";

export const metadata: Metadata = {
  title: "Access denied",
  description: "You do not have permission to view this page.",
};

export default function UnauthorizedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 justify-center py-24">
          <Spinner className="size-6 text-saffron" />
        </div>
      }
    >
      <UnauthorizedContent />
    </Suspense>
  );
}
