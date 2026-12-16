import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/shared/brand-logo";

/** Custom 404 page shown for any unknown route or missing package. */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center">
      <BrandLogo />

      <p className="mt-12 text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
        404 — Page not found
      </p>
      <h1 className="mt-2.5 font-heading text-[2.2rem] leading-tight font-semibold tracking-tight sm:text-[2.6rem]">
        This dish isn&apos;t on the menu
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted-foreground">
        The page you are looking for doesn&apos;t exist, may have been moved, or the package is no
        longer available. Let&apos;s get you back to something delicious.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
        <Button asChild>
          <Link href="/">
            <Home /> Back to Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/packages">
            <Search /> Explore Packages
          </Link>
        </Button>
      </div>
    </div>
  );
}
