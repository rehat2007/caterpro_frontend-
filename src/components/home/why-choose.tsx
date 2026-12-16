import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  LockKeyhole,
  MessagesSquare,
  ReceiptText,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

const BENEFITS = [
  {
    title: "Verified Catering Partners",
    description:
      "Every catering business is reviewed and approved by our team before its packages go live on the platform.",
    icon: ShieldCheck,
  },
  {
    title: "Flexible Catering Packages",
    description:
      "From intimate family gatherings to large weddings and corporate events — find a menu built for your occasion.",
    icon: UtensilsCrossed,
  },
  {
    title: "Transparent Pricing",
    description:
      "Every package has a fixed price per person. No hidden charges, no haggling — the total is clear before you book.",
    icon: ReceiptText,
  },
  {
    title: "Easy Booking Management",
    description:
      "Request a booking, track approvals, and follow preparation, progress and completion right from your dashboard.",
    icon: CalendarCheck2,
  },
  {
    title: "Secure Online Payments",
    description:
      "Pay only after your event is completed, through a secure gateway — with a receipt and PDF quotation for your records.",
    icon: LockKeyhole,
  },
];

/** "Why Choose CaterPro?" — sticky heading column + a quiet list of reasons. */
export function WhyChoose() {
  return (
    <section className="border-y border-border bg-secondary/40 py-16 sm:py-20">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
        <Reveal>
          <div className="lg:sticky lg:top-24">
            <SectionHeading
              align="left"
              eyebrow="The CaterPro difference"
              title="Why Choose CaterPro?"
              description="We take the stress out of booking caterers so you can focus on your guests."
            />
            <Button asChild variant="outline" className="mt-6">
              <Link href="/packages">
                Browse packages <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>

        <div>
          <ul className="border-t border-border">
            {BENEFITS.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Reveal key={benefit.title} delay={index * 0.05}>
                  <li className="flex gap-4 border-b border-border py-5">
                    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-paprika">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-semibold tracking-tight">{benefit.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {benefit.description}
                      </p>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ul>

          <Reveal delay={0.2}>
            <div className="mt-6 flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-saffron">
                  <MessagesSquare className="size-4" />
                </span>
                <div>
                  <p className="text-[15px] font-semibold tracking-tight">Not sure which menu fits your event?</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    Ask the AI Catering Assistant in the corner — it recommends from live package data only.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
