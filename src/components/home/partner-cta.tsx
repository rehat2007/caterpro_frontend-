import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

const PARTNER_IMAGE =
  "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1100&q=85";

const PERKS = [
  "Free partner profile and package listings",
  "Reach event hosts looking for catering right now",
  "Manage requests, events and payments in one dashboard",
];

/** Closing call-to-action aimed at catering businesses. */
export function PartnerCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="overflow-hidden rounded-2xl bg-espresso text-cream">
            <div className="grid items-center gap-10 p-7 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:p-12">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-saffron uppercase">
                  For catering businesses
                </p>
                <h2 className="mt-3 font-heading text-[1.9rem] leading-tight font-semibold tracking-tight text-balance sm:text-[2.25rem]">
                  Grow your catering business with CaterPro
                </h2>
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-cream/70">
                  Join as a catering partner, publish your packages, and let event hosts come to
                  you. We handle discovery and booking management so you can focus on the food.
                </p>

                <ul className="mt-6 space-y-2.5">
                  {PERKS.map((perk) => (
                    <li key={perk} className="flex items-start gap-2.5 text-sm text-cream/85">
                      <Check className="mt-0.5 size-4 shrink-0 text-saffron" strokeWidth={2.5} />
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
                    className="h-11 border-cream/20 bg-transparent px-5 text-cream hover:border-cream/40 hover:bg-cream/10 hover:text-cream"
                  >
                    <Link href="/about">Learn more</Link>
                  </Button>
                </div>
              </div>

              <div className="relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-cream/5 lg:block">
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
        </Reveal>
      </div>
    </section>
  );
}
