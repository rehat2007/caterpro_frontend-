"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Briefcase,
  Cake,
  Heart,
  PartyPopper,
  Trees,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet } from "@/lib/api";
import type { Category } from "@/types";

/** Admin can store a lucide icon name per category; map the names we support. */
const ICON_MAP: Record<string, LucideIcon> = {
  Heart,
  Briefcase,
  Cake,
  Trees,
  Users,
  UtensilsCrossed,
  PartyPopper,
};

/** Home page section: popular catering categories (dynamic). */
export function CategoriesSection() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories").then((res) => res.data),
  });

  // Nothing to show (no categories yet or backend unreachable) -> hide the whole section.
  if (isError || (!isPending && (!data || data.length === 0))) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            align="left"
            eyebrow="Browse by occasion"
            title="Popular Catering Categories"
            description="From grand weddings to relaxed family gatherings — start with the kind of event you're planning."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isPending
            ? Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="overflow-hidden rounded-xl border border-border bg-card">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-3/4" />
                  </div>
                </div>
              ))
            : data!.map((category, index) => {
                const Icon = ICON_MAP[category.icon ?? ""] ?? UtensilsCrossed;
                return (
                  <Reveal key={category._id} delay={index * 0.05} className="h-full">
                    <Link
                      href={`/packages?category=${category.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/25"
                    >
                      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                        {category.image ? (
                          <Image
                            src={category.image}
                            alt={category.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-accent text-saffron">
                            <Icon className="size-8" />
                          </div>
                        )}
                        <span className="absolute top-3 left-3 flex size-8 items-center justify-center rounded-lg bg-card/95 text-espresso">
                          <Icon className="size-4" />
                        </span>
                      </div>

                      <div className="flex flex-1 items-start justify-between gap-3 p-4">
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-semibold tracking-tight">{category.name}</h3>
                          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                            {category.description || "Explore packages for this occasion."}
                          </p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1.5">
                          <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
                          <span className="text-[11px] font-medium whitespace-nowrap text-muted-foreground">
                            {category.packageCount ?? 0} {(category.packageCount ?? 0) === 1 ? "package" : "packages"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
        </div>
      </div>
    </section>
  );
}
