"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck2,
  ChevronRight,
  Clock,
  FileText,
  Info,
  Mail,
  MapPin,
  Phone,
  SearchX,
  ShieldCheck,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { StarRating } from "@/components/shared/star-rating";
import { Spinner } from "@/components/shared/spinner";
import { WishlistButton } from "@/components/packages/wishlist-button";
import { BookingRequestModal } from "@/components/bookings/booking-request-modal";
import { apiGet, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatBDT, getInitials } from "@/lib/format";
import { FOOD_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { CateringPackage, FoodCategory, MenuItem } from "@/types";

/** Group menu items by food category, keeping the canonical category order. */
function groupMenuItems(items: MenuItem[]): { category: FoodCategory; items: MenuItem[] }[] {
  return FOOD_CATEGORIES.map((category) => ({
    category,
    items: items.filter((item) => item.foodCategory === category),
  })).filter((group) => group.items.length > 0);
}

/** Full package details page content (client component fed by /api/packages/:id). */
export function PackageDetails({ id }: { id: string }) {
  const { data: session, isPending: sessionPending } = useSession();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  const { data: pkg, isPending, isError, error, refetch } = useQuery({
    queryKey: ["package", id],
    queryFn: () => apiGet<CateringPackage>(`/packages/${id}`).then((res) => res.data),
    retry: false,
  });

  if (isPending) return <PackageDetailsSkeleton />;

  if (isError) {
    const notFound = error instanceof ApiError && (error.status === 404 || error.status === 400);
    if (notFound) {
      return (
        <section className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-accent text-saffron">
            <SearchX className="size-8" />
          </span>
          <h1 className="mt-6 font-heading text-3xl font-semibold tracking-tight">Package not found</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            This catering package doesn&apos;t exist or is no longer available. It may have been removed by the
            catering partner.
          </p>
          <Button asChild className="mt-6">
            <Link href="/packages">
              <ArrowLeft /> Back to All Packages
            </Link>
          </Button>
        </section>
      );
    }
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <ErrorState
          title="Couldn't load this package"
          message="Something went wrong while fetching the package details."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  const images = [pkg.image, ...(pkg.gallery ?? [])].filter(Boolean);
  const activeImage = selectedImage ?? pkg.image;
  const menuGroups = groupMenuItems(pkg.menuItems);
  const role = (session?.user as { role?: string } | undefined)?.role;
  const isCustomer = Boolean(session) && role === "customer";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href="/packages" className="transition-colors hover:text-foreground">
          Catering Packages
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="max-w-[200px] truncate text-foreground sm:max-w-xs">{pkg.name}</span>
      </nav>

      {/* Title block */}
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {pkg.isFeatured ? <Badge className="border-0 bg-saffron text-espresso hover:bg-saffron">Featured Package</Badge> : null}
            {pkg.ratingCount > 0 ? <StarRating value={pkg.ratingAvg} showValue count={pkg.ratingCount} size="md" /> : null}
          </div>
          <h1 className="mt-2 font-heading text-[1.9rem] leading-tight font-semibold tracking-tight text-balance sm:text-[2.2rem]">
            {pkg.name}
          </h1>
          {pkg.manager ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <BadgeCheck className="size-4 text-sage" /> By {pkg.manager.businessName}
            </p>
          ) : null}
        </div>
        {/* Wishlist toggle for signed-in customers */}
        <WishlistButton variant="button" packageId={pkg._id} />
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        {/* LEFT COLUMN */}
        <div className="min-w-0 space-y-8">
          {/* Image gallery */}
          <div>
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
              <Image
                src={activeImage}
                alt={pkg.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                className="object-cover"
              />
              {pkg.category ? (
                <Badge className="absolute top-3 left-3 border-0 bg-card/95 text-espresso shadow-sm backdrop-blur hover:bg-card">
                  {pkg.category.name}
                </Badge>
              ) : null}
            </div>
            {images.length > 1 ? (
              <div className="mt-3 flex flex-wrap gap-3">
                {images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(src)}
                    aria-label={`View image ${index + 1}`}
                    className={cn(
                      "relative size-16 overflow-hidden rounded-lg border-2 bg-muted transition-colors",
                      activeImage === src ? "border-foreground" : "border-transparent opacity-80 hover:opacity-100"
                    )}
                  >
                    <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Description */}
          <section>
            <h2 className="font-heading text-xl font-semibold tracking-tight">About this package</h2>
            <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-muted-foreground">{pkg.description}</p>
          </section>

          {/* Menu items */}
          <section className="border-t border-border pt-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading text-xl font-semibold tracking-tight">Included Menu Items</h2>
              <span className="text-[13px] text-muted-foreground">{pkg.menuItems.length} items included</span>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Everything below is part of the fixed price — no surprises on the day of your event.
            </p>

            <div className="mt-6 space-y-7">
              {menuGroups.map((group) => (
                <div key={group.category}>
                  <h3 className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    {group.category} <span className="ml-1 font-normal normal-case">· {group.items.length}</span>
                  </h3>
                  <div className="mt-3 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <article key={item._id ?? item.name} className="flex gap-3">
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {item.image ? (
                            <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                              <UtensilsCrossed className="size-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 pt-0.5">
                          <h4 className="text-sm font-medium">{item.name}</h4>
                          {item.description ? (
                            <p className="mt-0.5 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">
                              {item.description}
                            </p>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Additional info */}
          {pkg.additionalInfo ? (
            <section className="rounded-lg border-l-2 border-saffron bg-accent/50 px-4 py-3.5">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Info className="size-4 text-saffron" /> Additional information
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{pkg.additionalInfo}</p>
            </section>
          ) : null}
        </div>

        {/* RIGHT COLUMN (sticky) */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* Booking card */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[13px] text-muted-foreground">From</p>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3.5" /> Min. {pkg.minGuests} guests
              </p>
            </div>
            <p className="mt-0.5 font-heading text-[2rem] leading-tight font-semibold tracking-tight text-espresso tabular-nums">
              {formatBDT(pkg.pricePerPerson)}
              <span className="font-sans text-[13px] font-normal text-muted-foreground"> / person</span>
            </p>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Category</dt>
                <dd className="font-medium">{pkg.category?.name ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Menu items</dt>
                <dd className="font-medium">{pkg.menuItems.length} included</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted-foreground">Catering partner</dt>
                <dd className="max-w-[60%] truncate text-right font-medium">{pkg.manager?.businessName ?? "—"}</dd>
              </div>
            </dl>

            <div className="mt-5">
              {sessionPending ? (
                <Skeleton className="h-11 w-full rounded-lg" />
              ) : !session ? (
                <Button asChild className="h-10 w-full">
                  <Link href={`/login?next=/packages/${pkg._id}`}>Sign in to Book</Link>
                </Button>
              ) : !isCustomer ? (
                <>
                  <Button disabled className="h-10 w-full">
                    Book This Package
                  </Button>
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    Only customer accounts can book packages.
                  </p>
                </>
              ) : (
                <Button className="h-10 w-full" onClick={() => setBookingOpen(true)}>
                  <CalendarCheck2 /> Book This Package
                </Button>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 rounded-lg bg-accent/70 px-3 py-2.5 text-xs leading-relaxed text-espresso">
              <Wallet className="mt-0.5 size-3.5 shrink-0 text-saffron" />
              No advance payment. You pay the full amount online only after the catering service has been
              completed.
            </p>

            <ul className="mt-4 space-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 shrink-0" /> Secure Stripe checkout (test mode)
              </li>
              <li className="flex items-center gap-2">
                <FileText className="size-3.5 shrink-0" /> PDF quotation available once confirmed
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-3.5 shrink-0" /> Free cancellation while the request is pending
              </li>
            </ul>
          </div>

          {/* Manager / business card */}
          {pkg.manager ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <div className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-espresso font-heading text-sm text-cream">
                  {pkg.manager.businessImage ? (
                    <Image src={pkg.manager.businessImage} alt={pkg.manager.businessName} fill sizes="44px" className="object-cover" />
                  ) : (
                    getInitials(pkg.manager.businessName)
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{pkg.manager.businessName}</p>
                  <p className="flex items-center gap-1 text-xs text-sage">
                    <BadgeCheck className="size-3.5" /> Verified Catering Partner
                  </p>
                </div>
              </div>
              {pkg.manager.description ? (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pkg.manager.description}</p>
              ) : null}
              <ul className="mt-4 space-y-2 border-t border-border pt-4 text-[13px]">
                {pkg.manager.contactNumber ? (
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-3.5 shrink-0" /> {pkg.manager.contactNumber}
                  </li>
                ) : null}
                {pkg.manager.address ? (
                  <li className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" /> {pkg.manager.address}
                  </li>
                ) : null}
                <li className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="size-3.5 shrink-0" /> Bookings managed through CaterPro
                </li>
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      {/* Booking modal (customers only) */}
      {isCustomer ? (
        <BookingRequestModal pkg={pkg} open={bookingOpen} onOpenChange={setBookingOpen} />
      ) : null}

      {/* Extra breathing room on mobile */}
      <div className="h-6" />
    </div>
  );
}

/** Loading skeleton shown while the package is being fetched. */
function PackageDetailsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-4 w-64" />
      <Skeleton className="mt-6 h-6 w-32 rounded-full" />
      <Skeleton className="mt-3 h-10 w-2/3" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Skeleton className="aspect-[16/10] w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
      </div>
      <div className="mt-6 flex justify-center">
        <Spinner className="size-5 text-saffron" />
      </div>
    </div>
  );
}
