"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { PackageCard } from "@/components/packages/package-card";
import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton";
import { apiGet } from "@/lib/api";
import type { CateringPackage } from "@/types";

/** Home page section: featured packages loaded dynamically from the backend. */
export function FeaturedPackages() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["packages", "featured"],
    queryFn: () => apiGet<CateringPackage[]>("/packages?featured=true&limit=6").then((res) => res.data),
  });

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <SectionHeading
              align="left"
              eyebrow="Handpicked for you"
              title="Featured Catering Packages"
              description="Fixed-price menus from verified catering partners — what you see is what you pay per person."
            />
            <Button asChild variant="outline" className="hidden shrink-0 sm:inline-flex">
              <Link href="/packages">
                View All Packages <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div className="mt-12">
          {isPending ? (
            <PackageGridSkeleton count={6} />
          ) : isError ? (
            <ErrorState
              title="Couldn't load featured packages"
              message="The kitchen is temporarily out of reach. Please try again in a moment."
              onRetry={() => refetch()}
            />
          ) : data.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="No featured packages yet"
              description="Our catering partners are still preparing their menus. Check back soon or browse everything available."
              action={
                <Button asChild variant="outline">
                  <Link href="/packages">Browse all packages</Link>
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.map((pkg, index) => (
                  <Reveal key={pkg._id} delay={index * 0.05} className="h-full">
                    <PackageCard pkg={pkg} />
                  </Reveal>
                ))}
              </div>
              <div className="mt-10 text-center sm:hidden">
                <Button asChild variant="outline" className="h-11 px-6">
                  <Link href="/packages">
                    View All Packages <ArrowRight />
                  </Link>
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
