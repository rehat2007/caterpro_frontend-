import { BadgeCheck, ClipboardList, PartyPopper, Search, Wallet } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { cn } from "@/lib/utils";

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
    <section className="border-y border-border bg-secondary/40 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            align="left"
            eyebrow="Simple & transparent"
            title="How CaterPro Works"
            description="From browsing menus to paying after your event — four straightforward steps, no guesswork."
          />
        </Reveal>

        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={index * 0.06} className="h-full">
                <article
                  className={cn(
                    "h-full",
                    index > 0 && "lg:border-l lg:border-border lg:pl-8"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-card text-espresso">
                      <Icon className="size-4" />
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground tabular-nums uppercase">
                      Step {item.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[17px] leading-snug font-semibold tracking-tight">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.08}>
          <p className="mt-12 flex items-center gap-2 border-t border-border pt-6 text-sm text-muted-foreground">
            <Wallet className="size-4 shrink-0 text-saffron" />
            No advance payment — you pay the full amount only after the event is completed.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
