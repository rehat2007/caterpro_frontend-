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
  Star,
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
          <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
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
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[2rem] border border-border bg-muted shadow-warm-sm">
              <Image
                src={activeImage}
                alt={pkg.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 760px"
                className="object-cover"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso/55 via-espresso/5 to-transparent" />
              <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
                {pkg.category ? (
                  <Badge className="border-0 bg-card/95 px-3 py-1 text-espresso shadow-sm backdrop-blur hover:bg-card">
                    {pkg.category.name}
                  </Badge>
                ) : null}
                {pkg.ratingCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-espresso shadow-sm backdrop-blur">
                    <Star className="size-3.5 fill-saffron text-saffron" />
                    {pkg.ratingAvg.toFixed(1)} ({pkg.ratingCount} {pkg.ratingCount === 1 ? "review" : "reviews"})
                  </span>
                ) : null}
              </div>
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
                      "relative size-20 overflow-hidden rounded-xl border-2 bg-muted transition-colors",
                      activeImage === src ? "border-saffron ring-2 ring-saffron/30 ring-offset-2 ring-offset-background" : "border-transparent hover:border-saffron/50"
                    )}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Description */}
          <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
            <h2 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20">
                <Info className="size-5" />
              </span>
              About this package
            </h2>
            <p className="mt-4 leading-relaxed whitespace-pre-line text-muted-foreground">{pkg.description}</p>
          </section>

          {/* Menu items */}
          <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20">
                  <UtensilsCrossed className="size-5" />
                </span>
                Included Menu Items
              </h2>
              <span className="rounded-full border border-border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground">
                {pkg.menuItems.length} items included
              </span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Everything below is part of the fixed price — no surprises on the day of your event.
            </p>

            <div className="mt-6 space-y-8">
              {menuGroups.map((group) => (
                <div key={group.category}>
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-gradient-to-b from-saffron to-paprika" />
                    <h3 className="text-xs font-semibold tracking-[0.16em] text-espresso uppercase">{group.category}</h3>
                    <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-medium text-espresso">{group.items.length}</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <article key={item._id ?? item.name} className="flex gap-3 rounded-2xl border border-border/80 bg-background/60 p-3 transition-colors hover:border-saffron/50 hover:bg-accent/30">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                          {item.image ? (
                            <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-saffron">
                              <UtensilsCrossed className="size-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="text-sm font-semibold">{item.name}</h4>
                            <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-medium text-muted-foreground">
                              {item.foodCategory}
                            </Badge>
                          </div>
                          {item.description ? (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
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
            <section className="rounded-3xl border border-saffron/30 bg-gradient-to-br from-accent/70 to-secondary/40 p-6 sm:p-7">
              <h2 className="flex items-center gap-2 font-heading text-xl font-semibold tracking-tight">
                <Info className="size-5 text-saffron" /> Additional Information
              </h2>
              <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-foreground/80">{pkg.additionalInfo}</p>
            </section>
          ) : null}
        </div>

        {/* RIGHT COLUMN (sticky) */}
        <aside className="space-y-5 lg:sticky lg:top-24">
          {/* Booking card */}
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 pt-7 shadow-warm-sm">
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-saffron via-paprika to-sage" />
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">Price per person</p>
            <p className="mt-1 font-heading text-4xl font-semibold tracking-tight text-espresso">
              {formatBDT(pkg.pricePerPerson)}
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="size-4" /> Minimum {pkg.minGuests} guests
            </p>

            <dl className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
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
                <Button asChild className="h-11 w-full text-sm">
                  <Link href={`/login?next=/packages/${pkg._id}`}>Sign in to Book</Link>
                </Button>
              ) : !isCustomer ? (
                <>
                  <Button disabled className="h-11 w-full text-sm">
                    Book This Package
                  </Button>
                  <p className="mt-2 text-center text-xs text-muted-foreground">
                    Only customer accounts can book packages.
                  </p>
                </>
              ) : (
                <Button className="h-11 w-full text-sm" onClick={() => setBookingOpen(true)}>
                  <CalendarCheck2 /> Book This Package
                </Button>
              )}
            </div>

            <p className="mt-4 flex items-start gap-2 rounded-2xl border border-saffron/30 bg-accent/60 p-3 text-xs leading-relaxed text-espresso">
              <Wallet className="mt-0.5 size-4 shrink-0 text-saffron" />
              No advance payment. You pay the full amount online only after the catering service has been
              completed.
            </p>

            <ul className="mt-4 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 shrink-0 text-sage" /> Secure Stripe checkout (test mode)
              </li>
              <li className="flex items-center gap-2">
                <FileText className="size-4 shrink-0 text-sage" /> PDF quotation available once confirmed
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-sage" /> Free cancellation while the request is pending
              </li>
            </ul>
          </div>

          {/* Manager / business card */}
          {pkg.manager ? (
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-espresso font-heading text-sm text-cream ring-2 ring-saffron/30 ring-offset-2 ring-offset-card">
                  {pkg.manager.businessImage ? (
                    <Image src={pkg.manager.businessImage} alt={pkg.manager.businessName} fill sizes="48px" className="object-cover" />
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
              <ul className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
                {pkg.manager.contactNumber ? (
                  <li className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="size-3.5 text-saffron" /> {pkg.manager.contactNumber}
                  </li>
                ) : null}
                {pkg.manager.address ? (
                  <li className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-saffron" /> {pkg.manager.address}
                  </li>
                ) : null}
                <li className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="size-3.5 text-saffron" /> Bookings managed through CaterPro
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
          <Skeleton className="aspect-[16/10] w-full rounded-3xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
        <div className="space-y-5">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
      <div className="mt-6 flex justify-center">
        <Spinner className="size-5 text-saffron" />
      </div>
    </div>
  );
}
