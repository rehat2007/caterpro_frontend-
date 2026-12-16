"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  PartyPopper,
  Plus,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/shared/stat-card";
import { StatusDonut } from "@/components/dashboard/status-donut";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiGet } from "@/lib/api";
import { formatBDT, formatDate, getInitials } from "@/lib/format";
import { useSession } from "@/lib/auth-client";
import type { Booking, BookingStatus } from "@/types";

interface CustomerSummary {
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalPaid: number;
  awaitingPayment: { count: number; amount: number };
  byStatus: { status: string; count: number }[];
  recentBookings: Booking[];
}

/** Customer dashboard overview: KPI cards, recent bookings and status chart. */
export function CustomerOverview() {
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(" ")[0] ?? "there";

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["my-summary"],
    queryFn: () => apiGet<CustomerSummary>("/bookings/my/summary").then((res) => res.data),
  });

  return (
    <div>
      {/* Welcome banner */}
      <div className="relative mb-6 overflow-hidden rounded-[2rem] bg-espresso p-6 text-cream shadow-warm-sm sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-10 size-72 rounded-full bg-saffron/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-paprika/20 blur-3xl" />
        <div className="pattern-dots pointer-events-none absolute top-6 right-8 hidden size-24 text-cream/15 md:block" />
        <div className="relative flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-saffron uppercase">
              <span className="h-px w-5 bg-saffron/70" aria-hidden="true" /> Customer Dashboard
            </p>
            <h1 className="mt-2.5 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Welcome back, {firstName}!
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-cream/70">
              Track your catering bookings, events and payments in one place.
            </p>
          </div>
          <Button asChild className="h-11 bg-saffron px-5 text-espresso shadow-none hover:bg-saffron/90">
            <Link href="/dashboard/customer/packages">
              <Plus /> Book Catering
            </Link>
          </Button>
        </div>
      </div>

      {isError ? (
        <ErrorState
          title="Couldn't load your dashboard"
          message="We couldn't fetch your booking summary."
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {/* Awaiting payment reminder */}
          {data && data.awaitingPayment.count > 0 ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-saffron/40 bg-accent px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-saffron/20 text-saffron">
                  <Wallet className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {data.awaitingPayment.count} completed {data.awaitingPayment.count === 1 ? "event is" : "events are"} awaiting payment
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total due: {formatBDT(data.awaitingPayment.amount)} — pay securely to complete your booking.
                  </p>
                </div>
              </div>
              <Button asChild size="sm">
                <Link href="/dashboard/customer/bookings?status=completed">
                  View & Pay <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : null}

          {/* KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {isPending || !data
              ? Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-[104px] w-full rounded-xl" />
                ))
              : [
                  { title: "Total Bookings", value: data.totalBookings, icon: CalendarCheck2, cls: "bg-accent text-saffron" },
                  { title: "Pending Requests", value: data.pendingRequests, icon: CalendarClock, cls: "bg-amber-100 text-amber-700" },
                  { title: "Confirmed Bookings", value: data.confirmedBookings, icon: CheckCircle2, cls: "bg-sky-100 text-sky-700" },
                  { title: "Completed Events", value: data.completedEvents, icon: PartyPopper, cls: "bg-emerald-100 text-emerald-700" },
                  { title: "Total Amount Paid", value: formatBDT(data.totalPaid), icon: Wallet, cls: "bg-violet-100 text-violet-700" },
                ].map((item) => (
                  <StatCard
                    key={item.title}
                    title={item.title}
                    value={item.value}
                    icon={item.icon}
                    iconClassName={item.cls}
                  />
                ))}
          </div>

          {/* Recent bookings + status chart */}
          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <Card className="gap-0 py-0 lg:col-span-3">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
                <CardTitle className="text-base">Recent Bookings</CardTitle>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/dashboard/customer/bookings">
                    View all <ArrowRight />
                  </Link>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {isPending || !data ? (
                  <div className="space-y-3 p-5">
                    {[0, 1, 2].map((i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                ) : data.recentBookings.length === 0 ? (
                  <div className="p-5">
                    <EmptyState
                      icon={CalendarCheck2}
                      title="No bookings yet"
                      description="Explore catering packages and send your first booking request — it only takes a minute."
                      action={
                        <Button asChild>
                          <Link href="/dashboard/customer/packages">Explore Packages</Link>
                        </Button>
                      }
                      className="border-0 bg-transparent py-8"
                    />
                  </div>
                ) : (
                  <>
                    {/* Desktop table */}
                    <div className="hidden overflow-x-auto md:block">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="pl-5">Package</TableHead>
                            <TableHead>Event</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                            <TableHead className="pl-4">Status</TableHead>
                            <TableHead className="pr-5 text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {data.recentBookings.map((booking) => (
                            <TableRow key={booking._id}>
                              <TableCell className="pl-5">
                                <p className="max-w-[180px] truncate font-medium">{booking.packageSnapshot.name}</p>
                                <p className="text-xs text-muted-foreground">{booking.bookingCode}</p>
                              </TableCell>
                              <TableCell className="whitespace-nowrap text-sm">
                                {formatDate(booking.eventDate)}
                                <p className="text-xs text-muted-foreground">{booking.guestCount} guests</p>
                              </TableCell>
                              <TableCell className="text-right font-medium whitespace-nowrap">
                                {formatBDT(booking.totalAmount)}
                              </TableCell>
                              <TableCell className="pl-4">
                                <div className="flex flex-col gap-1">
                                  <BookingStatusBadge status={booking.status} />
                                  <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                                </div>
                              </TableCell>
                              <TableCell className="pr-5 text-right">
                                <Button asChild variant="outline" size="sm">
                                  <Link href={`/dashboard/customer/bookings/${booking._id}`}>View</Link>
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Mobile cards */}
                    <ul className="divide-y divide-border md:hidden">
                      {data.recentBookings.map((booking) => (
                        <li key={booking._id} className="space-y-2 p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-medium">{booking.packageSnapshot.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {booking.bookingCode} · {formatDate(booking.eventDate)}
                              </p>
                            </div>
                            <p className="font-semibold whitespace-nowrap">{formatBDT(booking.totalAmount)}</p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              <BookingStatusBadge status={booking.status} />
                              <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                            </div>
                            <Button asChild variant="outline" size="sm">
                              <Link href={`/dashboard/customer/bookings/${booking._id}`}>View</Link>
                            </Button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>

            <div className="space-y-6 lg:col-span-2">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Booking Status Overview</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? (
                    <Skeleton className="mx-auto h-44 w-44 rounded-full" />
                  ) : (
                    <StatusDonut data={data.byStatus.map((s) => ({ status: s.status as BookingStatus, count: s.count }))} />
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 bg-espresso py-0 text-cream">
                <CardContent className="p-5">
                  <p className="font-heading text-lg font-semibold">Planning your next event?</p>
                  <p className="mt-1 text-sm text-cream/70">
                    Browse fixed-price packages from verified caterers and book in minutes.
                  </p>
                  <Button asChild className="mt-4 bg-saffron text-espresso hover:bg-saffron/90">
                    <Link href="/dashboard/customer/packages">
                      Explore Packages <ArrowRight />
                    </Link>
                  </Button>
                  <p className="mt-3 text-xs text-cream/50">Signed in as {session?.user?.name ?? getInitials(firstName)}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
