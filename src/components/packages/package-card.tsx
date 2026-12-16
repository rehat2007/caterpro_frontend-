import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Users } from "lucide-react";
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
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-saffron/40 hover:shadow-warm-sm">
      <div className="relative">
        <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/45 via-transparent to-transparent" />
        </Link>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {pkg.category ? (
            <Badge className="border-0 bg-espresso/90 text-cream shadow-sm backdrop-blur hover:bg-espresso">
              {pkg.category.name}
            </Badge>
          ) : null}
          {pkg.isFeatured ? (
            <Badge className="border-0 bg-saffron text-espresso shadow-sm hover:bg-saffron">Featured</Badge>
          ) : null}
        </div>
        {/* Wishlist heart (customers only — the button renders nothing for other roles) */}
        <WishlistButton packageId={pkg._id} className="absolute top-3 right-3 z-10" />
        {/* Price tag on the image */}
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl bg-card/95 px-3 py-1.5 shadow-sm backdrop-blur">
          <span className="font-heading text-base font-semibold tracking-tight text-espresso">
            {formatBDT(pkg.pricePerPerson)}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground"> / person</span>
        </div>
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

        {pkg.manager?.businessName ? (
          <p className="mt-1 flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <BadgeCheck className="size-3.5 shrink-0 text-sage" />
            <span className="truncate">{pkg.manager.businessName}</span>
          </p>
        ) : null}

        <p className="mt-2 line-clamp-2 min-h-[2.6rem] text-sm leading-relaxed text-muted-foreground">
          {pkg.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/70 pt-4">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Users className="size-3.5 text-saffron" /> Min. {pkg.minGuests} guests
          </p>
          <Button asChild size="sm" className="shrink-0">
            <Link href={href}>
              View Details
              <ArrowRight className="transition-transform duration-300 group-hover/button:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
