import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  LockKeyhole,
  MessagesSquare,
  ReceiptText,
  ShieldCheck,
  Sparkles,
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

/** "Why Choose CaterPro?" — five benefit cards + one conversion card. */
export function WhyChoose() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="The CaterPro difference"
            title="Why Choose CaterPro?"
            description="We take the stress out of booking caterers so you can focus on your guests."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal key={benefit.title} delay={index * 0.06} className="h-full">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-warm-sm">
                  <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20 transition-transform duration-300 group-hover:scale-105">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {benefit.description}
                  </p>
                  <span
                    aria-hidden="true"
                    className="mt-5 block h-1 w-8 rounded-full bg-border transition-all duration-300 group-hover:w-14 group-hover:bg-saffron"
                  />
                </article>
              </Reveal>
            );
          })}

          <Reveal delay={0.36} className="h-full">
            <article className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-espresso p-6 text-cream shadow-warm-sm">
              {/* Decorative glow + dots */}
              <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-saffron/25 blur-3xl" />
              <div className="pattern-dots pointer-events-none absolute right-5 bottom-5 size-24 text-cream/15" />

              <div className="relative">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-saffron text-espresso">
                  <MessagesSquare className="size-5" />
                </span>
                <p className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-saffron uppercase">
                  <Sparkles className="size-3.5" /> AI Catering Assistant
                </p>
                <h3 className="mt-1.5 font-heading text-2xl font-semibold tracking-tight">
                  Still deciding on a menu?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/70">
                  Tell our AI Catering Assistant your event type, guest count and budget — it
                  suggests packages from our live catalog that actually fit.
                </p>
              </div>
              <Button
                asChild
                className="relative mt-6 h-10 w-fit bg-saffron px-5 text-espresso shadow-none hover:bg-saffron/90"
              >
                <Link href="/packages">
                  Browse packages <ArrowRight />
                </Link>
              </Button>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
