"use client";

import { useQuery } from "@tanstack/react-query";
import { Quote } from "lucide-react";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { StarRating } from "@/components/shared/star-rating";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet } from "@/lib/api";
import { getInitials } from "@/lib/format";
import type { Testimonial } from "@/types";

/** Home page section: real customer reviews. Hidden when there are none. */
export function TestimonialsSection() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["testimonials"],
    queryFn: () => apiGet<Testimonial[]>("/testimonials").then((res) => res.data),
  });

  if (isError) return null;
  if (!isPending && (!data || data.length === 0)) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Loved by event hosts"
            title="What Our Customers Say"
            description="Real reviews from customers who booked their catering through CaterPro."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {isPending
            ? Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-4 rounded-2xl border border-border bg-card p-6">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <div className="flex items-center gap-3 pt-2">
                    <Skeleton className="size-10 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                </div>
              ))
            : data!.map((testimonial, index) => (
                <Reveal key={testimonial._id} delay={index * 0.06} className="h-full">
                  <figure className="relative flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-warm-sm">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20"><Quote className="size-5" /></span>
                    <StarRating value={testimonial.rating} className="mt-3" />
                    <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground/90">
                      “{testimonial.comment}”
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                      <Avatar className="size-10">
                        {testimonial.customerImage ? (
                          <AvatarImage src={testimonial.customerImage} alt={testimonial.customerName} />
                        ) : null}
                        <AvatarFallback className="bg-espresso text-xs text-cream">
                          {getInitials(testimonial.customerName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{testimonial.customerName}</p>
                        {testimonial.packageName ? (
                          <p className="truncate text-xs text-muted-foreground">
                            {testimonial.packageName}
                          </p>
                        ) : null}
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
        </div>
      </div>
    </section>
  );
}
