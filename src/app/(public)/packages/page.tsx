import { Suspense } from "react";
import type { Metadata } from "next";
import { PackagesBrowser } from "@/components/packages/packages-browser";
import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton";

export const metadata: Metadata = {
  title: "All Catering Packages",
  description:
    "Browse all catering packages on CaterPro. Search by name, filter by category and price, and compare fixed-price menus.",
};

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <PackageGridSkeleton count={6} />
        </div>
      }
    >
      <PackagesBrowser />
    </Suspense>
  );
}
