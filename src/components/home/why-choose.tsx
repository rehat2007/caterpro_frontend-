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
      "Request a booking, chat-free approvals, and track preparation, progress and completion right from your dashboard.",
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

        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <Reveal key={benefit.title} delay={index * 0.06}>
                <article className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-paprika">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{benefit.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {benefit.description}
                  </p>
                </article>
              </Reveal>
            );
          })}

          <Reveal delay={0.36}>
            <article className="flex h-full flex-col justify-between rounded-2xl bg-espresso p-6 text-cream shadow-sm">
              <div>
                <span className="flex size-11 items-center justify-center rounded-xl bg-saffron/20 text-saffron">
                  <MessagesSquare className="size-5" />
                </span>
                <h3 className="mt-4 font-heading text-xl font-semibold">
                  Still deciding on a menu?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/70">
                  Tell our AI Catering Assistant your event type, guest count and
                  budget — it suggests packages that actually fit.
                </p>
              </div>
              <Button
                asChild
                variant="secondary"
                className="mt-6 w-fit bg-cream text-espresso hover:bg-cream/90"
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
