import Link from "next/link";
import { Home, Search, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/shared/brand-logo";

/** Custom 404 page shown for any unknown route or missing package. */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center">
      <BrandLogo />

      <p className="mt-10 font-heading text-7xl font-semibold tracking-tight text-saffron sm:text-8xl">
        404
      </p>
      <div className="mt-4 flex items-center gap-2 text-paprika">
        <UtensilsCrossed className="size-5" />
        <span className="text-sm font-semibold tracking-wide uppercase">Page not found</span>
      </div>
      <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
        This dish isn&apos;t on the menu
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
        The page you are looking for doesn&apos;t exist, may have been moved, or the
        package is no longer available. Let&apos;s get you back to something delicious.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild className="h-10 px-5">
          <Link href="/">
            <Home /> Back to Home
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-10 px-5">
          <Link href="/packages">
            <Search /> Explore Packages
          </Link>
        </Button>
      </div>
    </div>
  );
}
