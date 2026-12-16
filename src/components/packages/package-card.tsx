import Image from "next/image";
import Link from "next/link";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/shared/star-rating";
import { WishlistButton } from "@/components/packages/wishlist-button";
import { formatBDT } from "@/lib/format";
import type { CateringPackage } from "@/types";

/**
 * Package card used on the home page, the catalog and the customer dashboard.
 * Equal-height by design: image on top, flexible content, footer pinned to bottom.
 */
export function PackageCard({ pkg }: { pkg: CateringPackage }) {
  const href = `/packages/${pkg._id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {pkg.category ? (
            <Badge className="border-0 bg-espresso/90 text-cream hover:bg-espresso">
              {pkg.category.name}
            </Badge>
          ) : null}
          {pkg.isFeatured ? (
            <Badge className="border-0 bg-saffron text-espresso hover:bg-saffron">Featured</Badge>
          ) : null}
        </div>
        {/* Wishlist heart (customers only — the button renders nothing for other roles) */}
        <WishlistButton packageId={pkg._id} className="absolute top-3 right-3 z-10" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-heading text-lg font-semibold tracking-tight">
            {pkg.name}
          </h3>
          {pkg.ratingCount > 0 ? (
            <StarRating value={pkg.ratingAvg} showValue className="shrink-0 pt-1" />
          ) : null}
        </div>

        <p className="mt-2 line-clamp-2 min-h-[2.6rem] text-sm leading-relaxed text-muted-foreground">
          {pkg.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="font-heading text-xl font-semibold tracking-tight text-espresso">
              {formatBDT(pkg.pricePerPerson)}
              <span className="font-sans text-xs font-normal text-muted-foreground">
                {" "}
                / person
              </span>
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="size-3.5" /> Min. {pkg.minGuests} guests
            </p>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href={href}>View Details</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
