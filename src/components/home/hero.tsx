import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/reveal";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1100&q=80";
const HERO_IMAGE_SMALL =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&q=80";
const HERO_IMAGE_THIRD =
  "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=500&q=80";

/** Landing hero: headline, primary/secondary CTAs and an image collage. */
export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Soft warm glow accents */}
      <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-saffron/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-paprika/10 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
        {/* Left: copy + CTAs */}
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-saffron/30 bg-accent px-3.5 py-1.5 text-xs font-semibold text-espresso">
              <Sparkles className="size-3.5 text-saffron" />
              Trusted catering, booked in minutes
            </span>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="mt-5 font-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Catering that makes every occasion{" "}
              <span className="text-paprika">unforgettable</span>
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Discover fixed-price catering packages from verified professionals,
              request a booking for your event in minutes, and pay the full amount
              only after the service is delivered.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-11 px-5 text-sm">
                <Link href="/packages">
                  Explore Catering Services <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-11 px-5 text-sm">
                <Link href="/partner">Become a Catering Partner</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.32}>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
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
        <Reveal delay={0.15} className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-border/60 shadow-2xl shadow-espresso/10 sm:aspect-[5/5]">
            <Image
              src={HERO_IMAGE}
              alt="A professionally catered event spread with beautifully plated dishes"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 560px"
              className="object-cover"
            />
          </div>

          {/* Second, smaller photo */}
          <div className="absolute -bottom-6 -left-4 hidden w-40 overflow-hidden rounded-2xl border-4 border-background shadow-xl sm:block md:w-48">
            <div className="relative aspect-square">
              <Image
                src={HERO_IMAGE_SMALL}
                alt="Elegant wedding reception table setting"
                fill
                sizes="200px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Floating trust card */}
          <div className="absolute -top-4 -right-2 flex items-center gap-3 rounded-2xl border border-border bg-card/95 px-4 py-3 shadow-lg backdrop-blur sm:-right-4">
            <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-saffron">
              <Wallet className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">Pay After Service</p>
              <p className="text-xs text-muted-foreground">No advance payment needed</p>
            </div>
          </div>

          {/* Third image / rating chip */}
          <div className="absolute right-4 bottom-6 flex items-center gap-3 rounded-2xl border border-border bg-card/95 p-2 pr-4 shadow-lg backdrop-blur">
            <div className="relative size-12 overflow-hidden rounded-xl">
              <Image
                src={HERO_IMAGE_THIRD}
                alt="Chef plating a gourmet dish"
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-sm font-semibold">4.9 / 5 rated</p>
              <p className="text-xs text-muted-foreground">by happy event hosts</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
