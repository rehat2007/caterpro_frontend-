"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PackageCard } from "@/components/packages/package-card";
import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton";
import { apiGet } from "@/lib/api";
import type { CateringPackage } from "@/types";

/** Customer "Saved Packages" (wishlist) grid. */
export function WishlistGrid() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => apiGet<CateringPackage[]>("/wishlist").then((res) => res.data),
  });

  const packages = data ?? [];

  return (
    <div>
      <PageHeader
        title="Saved Packages"
        description="Packages you've saved for later. Tap the heart on any package to add or remove it."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/customer/packages">Explore More Packages</Link>
          </Button>
        }
      />

      {isPending ? (
        <PackageGridSkeleton count={3} />
      ) : isError ? (
        <ErrorState title="Couldn't load your saved packages" onRetry={() => refetch()} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No saved packages yet"
          description="Tap the heart icon on any catering package to save it here for later."
          action={
            <Button asChild>
              <Link href="/dashboard/customer/packages">Explore Packages</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}
