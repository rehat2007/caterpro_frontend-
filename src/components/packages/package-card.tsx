import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Users } from "lucide-react";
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
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors duration-200 hover:border-foreground/25">
      <div className="relative">
        <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={pkg.image}
            alt={pkg.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
        {pkg.isFeatured ? (
          <Badge className="absolute top-3 left-3 border-0 bg-espresso/90 text-cream hover:bg-espresso">
            Featured
          </Badge>
        ) : null}
        {/* Wishlist heart (customers only — the button renders nothing for other roles) */}
        <WishlistButton packageId={pkg._id} className="absolute top-3 right-3 z-10" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-paprika">
            {pkg.category?.name ?? "Catering"}
          </span>
          {pkg.ratingCount > 0 ? (
            <StarRating value={pkg.ratingAvg} showValue className="shrink-0" />
          ) : null}
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-heading text-[17px] font-semibold tracking-tight">
          {pkg.name}
        </h3>

        {pkg.manager?.businessName ? (
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <BadgeCheck className="size-3.5 shrink-0 text-sage" />
            <span className="truncate">{pkg.manager.businessName}</span>
          </p>
        ) : null}

        <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-[13px] leading-relaxed text-muted-foreground">
          {pkg.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="font-heading text-[1.15rem] leading-none font-semibold tracking-tight text-espresso tabular-nums">
              {formatBDT(pkg.pricePerPerson)}
              <span className="font-sans text-[11px] font-normal text-muted-foreground"> / person</span>
            </p>
            <p className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="size-3.5" /> Min. {pkg.minGuests} guests
            </p>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link href={href}>View details</Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
