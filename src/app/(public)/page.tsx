import Link from "next/link";
import { ChefHat, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

/**
 * Boilerplate landing placeholder.
 * Replaced by the real Home page (Hero, Featured Packages, Categories,
 * How It Works, Testimonials, Partner CTA) in Phase 2 & Phase 5.
 */
export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-6 py-24 text-center">
        <Badge
          variant="outline"
          className="gap-1.5 border-saffron/40 bg-accent px-3 py-1 text-xs font-medium text-espresso"
        >
          <Sparkles className="size-3.5 text-saffron" />
          Boilerplate ready — Phase 1
        </Badge>

        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-espresso text-cream">
            <ChefHat className="size-6" />
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
            {APP_NAME}
          </h1>
        </div>

        <p className="max-w-xl text-base text-muted-foreground sm:text-lg">
          {APP_TAGLINE}. Discover catering packages, request bookings for your
          events, track every step, and pay securely after the service is
          delivered.
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Button asChild size="lg" className="px-5">
            <Link href="/packages">Explore Catering Services</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="px-5">
            <Link href="/partner">Become a Catering Partner</Link>
          </Button>
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Stack: Next.js 16 · TypeScript · Tailwind CSS · shadcn/ui · Better Auth
          · TanStack Query · Express 5 · MongoDB · Stripe · Gemini
        </p>
      </section>
    </main>
  );
}
