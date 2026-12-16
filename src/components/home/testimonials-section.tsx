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
            align="left"
            eyebrow="Loved by event hosts"
            title="What Our Customers Say"
            description="Reviews are written by customers after their event is completed and paid — never bought or edited."
          />
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {isPending
            ? Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-4 rounded-xl border border-border bg-card p-5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <div className="flex items-center gap-3 pt-2">
                    <Skeleton className="size-9 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </div>
                </div>
              ))
            : data!.map((testimonial, index) => (
                <Reveal key={testimonial._id} delay={index * 0.05} className="h-full">
                  <figure className="flex h-full flex-col rounded-xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between">
                      <StarRating value={testimonial.rating} />
                      <Quote className="size-4 text-border" aria-hidden="true" />
                    </div>
                    <blockquote className="mt-3.5 flex-1 text-[15px] leading-relaxed text-foreground/90">
                      {testimonial.comment}
                    </blockquote>
                    <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                      <Avatar className="size-9">
                        {testimonial.customerImage ? (
                          <AvatarImage src={testimonial.customerImage} alt={testimonial.customerName} />
                        ) : null}
                        <AvatarFallback className="bg-espresso text-[11px] text-cream">
                          {getInitials(testimonial.customerName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{testimonial.customerName}</p>
                        {testimonial.packageName ? (
                          <p className="truncate text-xs text-muted-foreground">{testimonial.packageName}</p>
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
