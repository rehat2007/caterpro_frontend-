import { BadgeCheck, ClipboardList, PartyPopper, Search, Wallet } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";

const STEPS = [
  {
    step: "01",
    title: "Explore catering packages",
    description:
      "Browse fixed-price menus by category, compare what's included, and pick the package that fits your event.",
    icon: Search,
  },
  {
    step: "02",
    title: "Submit your event requirements",
    description:
      "Share your event date, venue, guest count and any special instructions. The total is calculated instantly.",
    icon: ClipboardList,
  },
  {
    step: "03",
    title: "Confirm your quotation",
    description:
      "The catering manager reviews availability and accepts your request. Your fixed-price booking is now confirmed.",
    icon: BadgeCheck,
  },
  {
    step: "04",
    title: "Enjoy your event",
    description:
      "Track event progress from preparation to completion, then pay securely online once the service is delivered.",
    icon: PartyPopper,
  },
];

/** Four-step explanation of the booking process. */
export function HowItWorks() {
  return (
    <section className="relative bg-card/50 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Simple & transparent"
            title="How CaterPro Works"
            description="From browsing menus to paying after your event — everything happens in four straightforward steps."
          />
        </Reveal>

        <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Subtle connector line behind the cards (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-14 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-transparent via-saffron/50 to-transparent lg:block"
          />

          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={index * 0.08} className="relative h-full">
                <article className="group relative flex h-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-warm-sm">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-5" />
                    </span>
                    <span className="font-heading text-4xl font-semibold text-border transition-colors duration-300 group-hover:text-saffron/50">
                      {item.step}
                    </span>
                  </div>
                  <p className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-saffron uppercase">
                    Step {item.step}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-10 flex w-fit items-center gap-2.5 rounded-full border border-saffron/30 bg-accent px-5 py-2.5 text-sm font-medium text-espresso shadow-xs">
            <span className="flex size-6 items-center justify-center rounded-full bg-saffron text-espresso">
              <Wallet className="size-3.5" />
            </span>
            No advance payment — you pay the full amount only after the event is completed.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
