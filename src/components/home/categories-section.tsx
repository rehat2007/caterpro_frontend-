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
    <section className="bg-card/50 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Something for every occasion"
            title="Popular Catering Categories"
            description="From grand weddings to relaxed family gatherings — find a catering style that fits your event."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {isPending
            ? Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="aspect-[4/3] w-full rounded-2xl" />
              ))
            : data!.map((category, index) => {
                const Icon = ICON_MAP[category.icon ?? ""] ?? UtensilsCrossed;
                return (
                  <Reveal key={category._id} delay={index * 0.06} className="h-full">
                    <Link
                      href={`/packages?category=${category.slug}`}
                      className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-3xl border border-border bg-espresso p-6 text-cream shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-warm-sm"
                    >
                      {category.image ? (
                        <Image
                          src={category.image}
                          alt={category.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover opacity-70 transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : null}
                      <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/40 to-transparent" />

                      <span className="absolute top-5 left-5 flex size-11 items-center justify-center rounded-xl bg-cream/15 text-saffron ring-1 ring-cream/20 backdrop-blur">
                        <Icon className="size-5" />
                      </span>
                      <span className="absolute top-5 right-5 flex size-9 items-center justify-center rounded-full bg-cream/15 text-cream opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                        <ArrowUpRight className="size-4" />
                      </span>

                      <div className="relative">
                        <h3 className="font-heading text-xl font-semibold">{category.name}</h3>
                        <p className="mt-1 line-clamp-2 text-sm text-cream/75">
                          {category.description || "Explore packages for this occasion."}
                        </p>
                        <p className="mt-2 text-xs font-medium tracking-wide text-saffron uppercase">
                          {category.packageCount ?? 0} {(category.packageCount ?? 0) === 1 ? "package" : "packages"}
                        </p>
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
