import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles, Star, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=85";
const HERO_IMAGE_SMALL =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=85";
const HERO_IMAGE_THIRD =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=500&q=85";

const HERO_FACTS = [
  { value: "5+", label: "Catering categories" },
  { value: "100%", label: "Fixed-price menus" },
  { value: "৳0", label: "Due before your event" },
];

/** Landing hero: headline, primary/secondary CTAs, key facts and an image collage. */
export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft warm glow accents + subtle grid pattern */}
      <div className="pointer-events-none absolute -top-32 -right-24 size-[28rem] rounded-full bg-saffron/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 size-[26rem] rounded-full bg-paprika/10 blur-3xl" />
      <div className="pattern-grid pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-24">
        {/* Left: copy + CTAs */}
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-accent px-4 py-1.5 text-xs font-semibold text-espresso shadow-xs">
              <Sparkles className="size-3.5 text-saffron" />
              Trusted catering, booked in minutes
            </span>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="mt-6 font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl xl:text-[4.1rem]">
              Catering that makes every occasion{" "}
              <span className="relative inline-block whitespace-nowrap text-paprika">
                unforgettable
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 12"
                  className="absolute -bottom-2 left-0 h-2.5 w-full text-saffron"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M3 9C50 3 120 2 217 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover fixed-price catering packages from verified professionals, request a
              booking for your event in minutes, and pay the full amount only after the
              service is delivered.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 px-6 text-sm shadow-warm-sm">
                <Link href="/packages">
                  Explore Catering Services <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-6 text-sm">
                <Link href="/partner">Become a Catering Partner</Link>
              </Button>
            </div>
          </Reveal>

          {/* Key facts strip */}
          <Reveal delay={0.32}>
            <dl className="mt-10 grid max-w-md grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-card/80 px-2 py-4 shadow-xs backdrop-blur">
              {HERO_FACTS.map((fact) => (
                <div key={fact.label} className="px-3 text-center sm:px-4">
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="font-heading text-2xl font-semibold tracking-tight text-espresso">
                    {fact.value}
                  </dd>
                  <dd className="mt-0.5 text-[11px] leading-snug font-medium text-muted-foreground">
                    {fact.label}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.38}>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-sage" />
                Verified catering partners
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="size-4 text-sage" />
                Transparent fixed pricing
              </li>
              <li className="flex items-center gap-2">
                <Wallet className="size-4 text-sage" />
                Pay after your event
              </li>
            </ul>
          </Reveal>
        </div>

        {/* Right: image collage */}
        <Reveal delay={0.15} className="relative mx-auto w-full max-w-xl pb-10 sm:pb-12 lg:max-w-none">
          {/* Decorative backdrop elements */}
          <div className="pattern-dots pointer-events-none absolute -top-6 right-0 size-36 text-saffron/50" />
          <div className="pointer-events-none absolute bottom-6 -left-6 size-52 rounded-full bg-saffron/20 blur-3xl" />

          {/* Main photo — slightly narrower, aligned right so the second photo has room on the left */}
          <div className="relative ml-auto aspect-[4/5] w-[86%] overflow-hidden rounded-[2.5rem] border-4 border-card shadow-warm sm:aspect-square">
            <Image
              src={HERO_IMAGE}
              alt="A professionally catered event spread with beautifully plated dishes"
              fill
              priority
              sizes="(max-width: 1024px) 80vw, 480px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/60 via-espresso/5 to-transparent" />

            {/* Verified partner pill — top-left (no longer hidden behind other elements) */}
            <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-card/95 py-1.5 pr-4 pl-1.5 shadow-sm backdrop-blur">
              <span className="flex size-6 items-center justify-center rounded-full bg-saffron text-espresso">
                <BadgeCheck className="size-3.5" />
              </span>
              <span className="text-xs font-semibold text-espresso">Verified Catering Partners</span>
            </div>

            {/* Bottom-left inside the main photo stays clean; caption sits bottom-right */}
            <p className="absolute bottom-5 right-5 text-right text-[11px] leading-tight font-medium tracking-wide text-cream/85 uppercase">
              Weddings · Corporate
              <br />
              Birthdays · Family events
            </p>
          </div>

          {/* Second photo — crisp, tilted editorial frame overlapping the bottom-left corner */}
          <div className="absolute bottom-0 left-0 z-20 hidden w-44 -rotate-3 overflow-hidden rounded-2xl border-4 border-background bg-muted shadow-warm-sm transition-transform duration-500 hover:rotate-0 sm:block md:w-60">
            <div className="relative aspect-[4/3]">
              <Image
                src={HERO_IMAGE_SMALL}
                alt="Elegant wedding reception table setting"
                fill
                sizes="(max-width: 768px) 176px, 240px"
                className="object-cover object-center"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent" />
              <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold tracking-wide text-cream">
                Weddings &amp; receptions
              </span>
            </div>
          </div>

          {/* Floating trust card */}
          <div className="animate-floaty absolute -top-5 right-0 z-30 flex items-center gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-warm-sm backdrop-blur">
            <span className="flex size-10 items-center justify-center rounded-xl bg-saffron text-espresso">
              <Wallet className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Pay After Service</p>
              <p className="text-xs text-muted-foreground">No advance payment needed</p>
            </div>
          </div>

          {/* Rating chip — bottom-right, clear of the second photo */}
          <div className="animate-floaty-delayed absolute right-0 bottom-16 z-30 flex items-center gap-3 rounded-2xl border border-border bg-card/95 p-2 pr-4 shadow-warm-sm backdrop-blur sm:bottom-20 lg:bottom-16">
            <div className="relative size-11 overflow-hidden rounded-xl">
              <Image
                src={HERO_IMAGE_THIRD}
                alt="Chef plating a gourmet dish"
                fill
                sizes="44px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="flex items-center gap-1 text-sm font-semibold">
                4.9 / 5 <Star className="size-3.5 fill-saffron text-saffron" />
              </p>
              <p className="text-xs text-muted-foreground">rated by happy event hosts</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
