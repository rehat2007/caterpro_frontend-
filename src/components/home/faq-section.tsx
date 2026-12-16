"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, MessageCircleQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    question: "How do I book a catering package?",
    answer:
      "Browse the catering packages, open the details page and click “Book This Package”. Fill in your event type, date, venue, guest count and any special instructions, then send the request. The catering manager reviews it and accepts or rejects based on availability. Once accepted, your booking is confirmed — no payment is needed at that stage.",
  },
  {
    question: "When and how do I pay?",
    answer:
      "You pay the full amount online only after the event is completed and the manager marks it as Completed. Open your booking from “My Bookings” and click Pay Now — you'll be taken to a secure Stripe checkout page. There is no advance payment and no partial payment.",
  },
  {
    question: "Is the package price negotiable?",
    answer:
      "No — every package has a fixed price per person set by the catering manager. The total booking amount is calculated automatically as price per person × number of guests, so what you see on the package page is exactly what you pay.",
  },
  {
    question: "Can I cancel a booking request?",
    answer:
      "Yes, you can cancel a booking request free of charge while it is still Pending. Once the catering manager has accepted the request it becomes Confirmed and can no longer be cancelled from your dashboard.",
  },
  {
    question: "What do I get after my booking is accepted?",
    answer:
      "Your booking page shows a live progress tracker (Confirmed → Preparing → In Progress → Completed), and you can download your approved quotation as a PDF at any time. You'll also get in-app notifications and emails when the status changes.",
  },
  {
    question: "Can I leave a review?",
    answer:
      "Absolutely. After your event is marked Completed and you have paid the full amount, open the booking and click “Write a Review”. Reviews appear as testimonials on the home page.",
  },
  {
    question: "How can I offer my own catering services?",
    answer:
      "Visit the “Become a Catering Partner” page and submit an application with your business details. Once a CaterPro admin approves it, your account is upgraded to a Catering Manager account with a dedicated dashboard where you can publish packages and manage bookings.",
  },
];

/** Home page FAQ: split layout with an animated accordion. */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-card/50 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* Left: heading + help card */}
          <div>
            <Reveal>
              <SectionHeading
                align="left"
                eyebrow="Good to know"
                title="Frequently Asked Questions"
                description="Everything you need to know about booking, paying and reviewing catering on CaterPro."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="mt-8 flex flex-col gap-4 rounded-3xl border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20">
                  <MessageCircleQuestion className="size-5" />
                </span>
                <div className="flex-1">
                  <p className="font-heading text-lg font-semibold">Still have questions?</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Our team usually replies within one business day.
                  </p>
                </div>
                <Button asChild variant="outline" className="shrink-0">
                  <Link href="/contact">
                    Contact us <ArrowRight />
                  </Link>
                </Button>
              </div>
            </Reveal>
          </div>

          {/* Right: accordion */}
          <Reveal delay={0.08}>
            <div className="space-y-3">
              {FAQS.map((faq, index) => {
                const open = openIndex === index;
                return (
                  <div
                    key={faq.question}
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-card transition-all duration-300",
                      open
                        ? "border-saffron/50 shadow-warm-sm"
                        : "border-border hover:border-saffron/30"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(open ? null : index)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex size-7 shrink-0 items-center justify-center rounded-lg font-heading text-xs font-semibold transition-colors",
                            open ? "bg-saffron text-espresso" : "bg-accent text-paprika"
                          )}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-semibold sm:text-base">{faq.question}</span>
                      </span>
                      <ChevronDown
                        className={cn(
                          "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
                          open && "rotate-180 text-saffron"
                        )}
                      />
                    </button>
                    <div
                      className={cn(
                        "grid transition-all duration-300 ease-out",
                        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-5 pl-[3.75rem] text-sm leading-relaxed text-muted-foreground">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
