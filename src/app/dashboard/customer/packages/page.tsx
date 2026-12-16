import { Suspense } from "react";
import type { Metadata } from "next";
import { PackagesBrowser } from "@/components/packages/packages-browser";
import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton";

export const metadata: Metadata = { title: "Explore Packages" };

/** /dashboard/customer/packages — same catalog browser, inside the dashboard shell. */
export default function CustomerPackagesPage() {
  return (
    <Suspense fallback={<PackageGridSkeleton count={6} />}>
      <PackagesBrowser
        heading="Explore Catering Packages"
        subheading="Find the perfect fixed-price menu for your event, open the details page and send a booking request."
      />
    </Suspense>
  );
}
