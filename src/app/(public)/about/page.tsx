import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, HeartHandshake, ReceiptText, ShieldCheck, Sparkles } from "lucide-react";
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
      <section className="relative overflow-hidden border-b border-border/70 bg-card/50">
        <div className="pointer-events-none absolute -top-20 right-0 size-80 rounded-full bg-saffron/15 blur-3xl" />
        <div className="pattern-dots pointer-events-none absolute top-10 right-10 hidden size-28 text-saffron/50 lg:block" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Reveal className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-accent px-3.5 py-1.5 text-xs font-semibold text-espresso">
              <Sparkles className="size-3.5 text-saffron" /> About CaterPro
            </span>
            <h1 className="mt-5 font-heading text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
              We make booking caterers as joyful as the event itself
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Finding the right caterer used to mean calling around, comparing unclear quotes and
              chasing confirmations. CaterPro brings everything into one transparent platform — for
              event hosts and catering businesses alike.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border shadow-xl shadow-espresso/10">
              <Image
                src={STORY_IMAGE}
                alt="Guests celebrating at a catered event"
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <SectionHeading
              align="left"
              eyebrow="Our story"
              title="One platform for every catering need"
              description="Weddings, birthdays, corporate meetings or family gatherings — booking catering should not be complicated."
            />
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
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
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="h-10 px-5">
                <Link href="/packages">
                  Explore Catering Services <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-10 px-5">
                <Link href="/partner">Become a Catering Partner</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Facts band */}
      <section className="pb-6">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <dl className="grid gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:grid-cols-3 sm:divide-x sm:divide-border sm:p-8">
              {[
                { value: "5+", label: "Catering categories", hint: "Weddings, corporate events, birthdays, outdoor & family gatherings" },
                { value: "3", label: "Dedicated dashboards", hint: "One each for customers, catering managers and platform admins" },
                { value: "৳0", label: "Advance payment", hint: "Pay the full amount online only after the event is completed" },
              ].map((item) => (
                <div key={item.label} className="px-1 sm:px-6">
                  <dt className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-heading text-4xl font-semibold tracking-tight text-espresso">{item.value}</dd>
                  <dd className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.hint}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-card/50 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="What we stand for"
              title="Values baked into every booking"
              description="Three simple principles guide how CaterPro works for customers and catering partners."
            />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 0.08} className="h-full">
                  <article className="flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-warm-sm">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-paprika">
                      <Icon className="size-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-semibold">{value.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value.description}</p>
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
