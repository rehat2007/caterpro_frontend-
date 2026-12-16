import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

const PARTNER_IMAGE =
  "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=80";

const PERKS = [
  "Free partner profile and package listings",
  "Reach event hosts looking for catering right now",
  "Manage requests, events and payments in one dashboard",
];

/** Closing call-to-action aimed at catering businesses. */
export function PartnerCta() {
  return (
    <section className="pb-20 sm:pb-24">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-espresso px-6 py-10 text-cream shadow-warm sm:px-10 sm:py-12 lg:px-14">
            <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-saffron/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-paprika/20 blur-3xl" />
            <div className="pattern-dots pointer-events-none absolute top-8 right-8 hidden size-28 text-cream/15 lg:block" />

            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-saffron uppercase">
                  <span className="h-px w-6 bg-saffron/70" aria-hidden="true" />
                  For catering businesses
                </p>
                <h2 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Grow your catering business with CaterPro
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream/70 sm:text-base">
                  Join as a catering partner, publish your packages, and let event hosts come to
                  you. We handle discovery and booking management so you can focus on the food.
                </p>

                <ul className="mt-6 space-y-3">
                  {PERKS.map((perk) => (
                    <li key={perk} className="flex items-start gap-3 text-sm text-cream/85">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-saffron text-espresso">
                        <Check className="size-3 stroke-[3]" />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg" className="h-11 bg-saffron px-5 text-espresso shadow-none hover:bg-saffron/90">
                    <Link href="/partner">
                      Become a Catering Partner <ArrowRight />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-11 border-cream/25 bg-transparent px-5 text-cream shadow-none hover:border-cream/50 hover:bg-cream/10 hover:text-cream"
                  >
                    <Link href="/about">Learn more</Link>
                  </Button>
                </div>
              </div>

              <div className="relative hidden lg:block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border-4 border-cream/10 shadow-2xl">
                  <Image
                    src={PARTNER_IMAGE}
                    alt="Catering team preparing dishes for a large event"
                    fill
                    sizes="520px"
                    className="object-cover"
                  />
                </div>
                {/* Floating stat card */}
                <div className="absolute -bottom-5 -left-5 rounded-2xl bg-card px-4 py-3 text-espresso shadow-warm-sm">
                  <p className="font-heading text-xl font-semibold">0৳</p>
                  <p className="text-[11px] font-medium text-muted-foreground">to join as a partner</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
