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
    <section className="pb-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-espresso px-6 py-10 text-cream sm:px-10 sm:py-12 lg:px-14">
            <div className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-saffron/20 blur-3xl" />

            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-saffron uppercase">
                  For catering businesses
                </p>
                <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Grow your catering business with CaterPro
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-cream/70 sm:text-base">
                  Join as a catering partner, publish your packages, and let event
                  hosts come to you. We handle discovery and booking management so
                  you can focus on the food.
                </p>

                <ul className="mt-6 space-y-2.5">
                  {PERKS.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5 text-sm text-cream/85">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-saffron/20 text-saffron">
                        <Check className="size-3" />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg" className="h-11 bg-saffron px-5 text-espresso hover:bg-saffron/90">
                    <Link href="/partner">
                      Become a Catering Partner <ArrowRight />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="h-11 border-cream/25 bg-transparent px-5 text-cream hover:bg-cream/10 hover:text-cream"
                  >
                    <Link href="/about">Learn more</Link>
                  </Button>
                </div>
              </div>

              <div className="relative hidden lg:block">
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-cream/10 shadow-2xl">
                  <Image
                    src={PARTNER_IMAGE}
                    alt="Catering team preparing dishes for a large event"
                    fill
                    sizes="520px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
