import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, HeartHandshake, ReceiptText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { HowItWorks } from "@/components/home/how-it-works";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how CaterPro connects event hosts with verified catering businesses through transparent fixed-price packages and pay-after-service bookings.",
};

const STORY_IMAGE =
  "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1000&q=80";

const FACTS = [
  {
    value: "5+",
    label: "Catering categories",
    hint: "Weddings, corporate events, birthdays, outdoor & family gatherings",
  },
  {
    value: "3",
    label: "Dedicated dashboards",
    hint: "One each for customers, catering managers and platform admins",
  },
  {
    value: "৳0",
    label: "Advance payment",
    hint: "Pay the full amount online only after the event is completed",
  },
];

const VALUES = [
  {
    title: "Curated quality",
    description:
      "Catering managers are reviewed by our team before they can publish packages, so you book with confidence.",
    icon: ShieldCheck,
  },
  {
    title: "Honest, fixed pricing",
    description:
      "Every package shows a fixed price per person and exactly which dishes are included. No haggling, no hidden fees.",
    icon: ReceiptText,
  },
  {
    title: "Built around trust",
    description:
      "You only pay after the event is completed — and our team is here to help if anything ever goes wrong.",
    icon: HeartHandshake,
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Intro */}
      <section className="border-b border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <Reveal className="max-w-3xl">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
              About CaterPro
            </p>
            <h1 className="mt-2.5 font-heading text-[2.3rem] leading-[1.1] font-semibold tracking-tight text-balance sm:text-[2.9rem]">
              We make booking caterers as joyful as the event itself
            </h1>
            <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted-foreground">
              Finding the right caterer used to mean calling around, comparing unclear quotes and
              chasing confirmations. CaterPro brings everything into one transparent platform — for
              event hosts and catering businesses alike.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Story + facts */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted">
                <Image
                  src={STORY_IMAGE}
                  alt="Guests celebrating at a catered event"
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <SectionHeading
                align="left"
                eyebrow="Our story"
                title="One platform for every catering need"
                description="Weddings, birthdays, corporate meetings or family gatherings — booking catering should not be complicated."
              />
              <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
                <p>
                  CaterPro connects customers with professional catering businesses through a
                  centralized marketplace. Customers browse fixed-price packages, see the complete
                  menu before booking, and submit a request in minutes.
                </p>
                <p>
                  Catering managers get a dedicated dashboard to publish packages, manage requests,
                  track event progress and view their revenue. And because payment happens only after
                  the service is completed, everyone can book with peace of mind.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-2.5">
                <Button asChild>
                  <Link href="/packages">
                    Explore Catering Services <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/partner">Become a Catering Partner</Link>
                </Button>
              </div>
            </Reveal>
          </div>

          {/* Facts strip */}
          <Reveal>
            <dl className="mt-16 grid gap-8 border-y border-border py-8 sm:grid-cols-3">
              {FACTS.map((item) => (
                <div key={item.label}>
                  <dt className="text-[12.5px] font-medium text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1.5 font-heading text-[2rem] leading-none font-semibold tracking-tight tabular-nums">
                    {item.value}
                  </dd>
                  <dd className="mt-2 max-w-xs text-[13px] leading-relaxed text-muted-foreground">
                    {item.hint}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-border bg-secondary/40 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              align="left"
              eyebrow="What we stand for"
              title="Values baked into every booking"
              description="Three simple principles guide how CaterPro works for customers and catering partners."
            />
          </Reveal>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 0.06} className="h-full">
                  <article className="h-full border-t border-foreground/15 pt-5">
                    <Icon className="size-5 text-paprika" />
                    <h3 className="mt-3 text-[17px] font-semibold tracking-tight">{value.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {value.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <HowItWorks />
    </>
  );
}
