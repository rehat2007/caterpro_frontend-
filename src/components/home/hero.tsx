import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, Star, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";
const HERO_IMAGE_SMALL =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=85";
const HERO_IMAGE_THIRD =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=700&q=85";

const HERO_FACTS = [
  { value: "5+", label: "Catering categories" },
  { value: "100%", label: "Fixed-price menus" },
  { value: "৳0", label: "Due before your event" },
];

const HERO_TRUST = ["Verified catering partners", "Transparent fixed pricing", "Pay after your event"];

/** Landing hero: typographic lead column + an editorial photo grid. */
export function Hero() {
  return (
    <section>
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:px-8 lg:py-20">
        {/* Left: message + actions */}
        <div>
          <Reveal>
            <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
              <span className="size-1.5 rounded-full bg-paprika" aria-hidden="true" />
              Catering, handled end to end
            </p>
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className="mt-5 font-heading text-[2.6rem] leading-[1.06] font-semibold tracking-[-0.025em] text-balance sm:text-[3.1rem] xl:text-[3.7rem]">
              Catering that makes every occasion{" "}
              <span className="text-paprika">unforgettable</span>.
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-muted-foreground">
              Discover fixed-price catering packages from verified professionals, request a
              booking in minutes, and pay the full amount only after the service is delivered.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-11 px-5">
                <Link href="/packages">
                  Explore Catering Services <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 px-5">
                <Link href="/partner">Become a Catering Partner</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.24}>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
              {HERO_FACTS.map((fact) => (
                <div key={fact.label}>
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="font-heading text-[1.75rem] leading-none font-semibold tracking-tight tabular-nums">
                    {fact.value}
                  </dd>
                  <dd className="mt-1.5 text-xs leading-snug text-muted-foreground">{fact.label}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.3}>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-muted-foreground">
              {HERO_TRUST.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-3.5 text-sage" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Right: editorial photo grid */}
        <Reveal delay={0.12}>
          <div className="grid grid-cols-12 gap-3 sm:gap-4">
            {/* Main photo */}
            <div className="relative col-span-8 aspect-[4/5] overflow-hidden rounded-2xl bg-muted">
              <Image
                src={HERO_IMAGE}
                alt="A professionally catered event spread with beautifully plated dishes"
                fill
                priority
                sizes="(max-width: 1024px) 60vw, 360px"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-espresso/70 to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-lg bg-card/95 py-1.5 pr-3 pl-1.5">
                <span className="flex size-6 items-center justify-center rounded-md bg-saffron text-espresso">
                  <BadgeCheck className="size-3.5" />
                </span>
                <span className="text-xs font-semibold text-espresso">Verified catering partners</span>
              </div>
            </div>

            {/* Side stack */}
            <div className="col-span-4 flex flex-col gap-3 pt-8 sm:gap-4">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={HERO_IMAGE_SMALL}
                  alt="Elegant wedding reception table setting"
                  fill
                  sizes="(max-width: 1024px) 30vw, 180px"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={HERO_IMAGE_THIRD}
                  alt="Chef plating a gourmet dish"
                  fill
                  sizes="(max-width: 1024px) 30vw, 180px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Caption strip under the photos */}
            <div className="col-span-12 mt-1 grid grid-cols-2 divide-x divide-border rounded-xl border border-border bg-card">
              <div className="flex items-center gap-3 px-4 py-3.5">
                <Wallet className="size-4 shrink-0 text-saffron" />
                <div>
                  <p className="text-[13px] font-semibold leading-tight">Pay after service</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">No advance payment needed</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3.5">
                <Star className="size-4 shrink-0 fill-saffron text-saffron" />
                <div>
                  <p className="text-[13px] font-semibold leading-tight">4.9 / 5 average rating</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">From verified customer reviews</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
