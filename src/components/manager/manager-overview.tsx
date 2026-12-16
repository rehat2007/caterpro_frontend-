"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  Clock,
  Package,
  PartyPopper,
  Plus,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusDonut } from "@/components/dashboard/status-donut";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { apiGet } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { buildMonthlySeries } from "@/lib/chart";
import type { Booking } from "@/types";

interface ManagerStats {
  totalPackages: number;
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  totalRevenue: number;
  successfulTransactions: number;
  awaitingPayment: { count: number; amount: number };
  byStatus: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; count: number }[];
  monthlyBookings: { month: string; count: number }[];
  popularPackages: { packageId: string; name: string; bookings: number; revenue: number }[];
  recentBookings: Booking[];
}

/** Manager overview: KPIs, revenue chart, status donut, popular packages, recent requests. */
export function ManagerOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["manager-stats"],
    queryFn: () => apiGet<ManagerStats>("/manager/stats").then((res) => res.data),
  });

  const revenueSeries = buildMonthlySeries(
    (data?.monthlyRevenue ?? []).map((row) => ({ month: row.month, value: row.revenue })),
    6
  );

  const maxPopular = Math.max(1, ...(data?.popularPackages ?? []).map((p) => p.bookings));

  return (
    <div>
      <PageHeader
        title="Manager Overview"
        description="Your catering business at a glance — packages, booking requests, events and revenue."
        action={
          <Button asChild>
            <Link href="/dashboard/manager/packages/new">
              <Plus /> Create Package
            </Link>
          </Button>
        }
      />

      {isError ? (
        <ErrorState
          title="Couldn't load your dashboard"
          message="We couldn't fetch your business statistics."
          onRetry={() => refetch()}
        />
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {isPending || !data ? (
              Array.from({ length: 6 }).map((_, index) => (
                <Skeleton key={index} className="h-[104px] w-full rounded-xl" />
              ))
            ) : (
              <>
                <StatCard title="Total Catering Packages" value={data.totalPackages} icon={Package} iconClassName="bg-accent text-saffron" />
                <StatCard title="Total Booking Requests" value={data.totalBookings} icon={ClipboardList} hint={`${data.pendingRequests} awaiting your review`} iconClassName="bg-sky-50 text-sky-700" />
                <StatCard title="Confirmed Bookings" value={data.confirmedBookings} icon={CalendarCheck2} hint="Active events in progress" iconClassName="bg-indigo-50 text-indigo-700" />
                <StatCard title="Completed Events" value={data.completedEvents} icon={PartyPopper} iconClassName="bg-emerald-50 text-emerald-700" />
                <StatCard title="Total Revenue" value={formatBDT(data.totalRevenue)} icon={Wallet} hint="Received via verified payments" iconClassName="bg-violet-50 text-violet-700" />
                <StatCard
                  title="Awaiting Payment"
                  value={formatBDT(data.awaitingPayment.amount)}
                  icon={Clock}
                  hint={`${data.awaitingPayment.count} completed ${data.awaitingPayment.count === 1 ? "event" : "events"} not paid yet`}
                  iconClassName="bg-amber-50 text-amber-700"
                />
              </>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            {/* Left column */}
            <div className="space-y-6 lg:col-span-3">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Monthly Revenue (last 6 months)</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? (
                    <Skeleton className="h-56 w-full" />
                  ) : (
                    <MonthlyBarChart data={revenueSeries} emptyLabel="No payments received yet." />
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Most Popular Packages</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? (
                    <div className="space-y-3">
                      {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-10 w-full" />
                      ))}
                    </div>
                  ) : data.popularPackages.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">No bookings yet — publish a package to get started.</p>
                  ) : (
                    <ul className="space-y-4">
                      {data.popularPackages.map((pkg) => (
                        <li key={pkg.packageId}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="truncate font-medium">{pkg.name}</span>
                            <span className="shrink-0 text-muted-foreground">
                              {pkg.bookings} {pkg.bookings === 1 ? "booking" : "bookings"} · {formatBDT(pkg.revenue)}
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-saffron"
                              style={{ width: `${Math.round((pkg.bookings / maxPopular) * 100)}%` }}
                            />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Recent Booking Requests</CardTitle>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/dashboard/manager/bookings">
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
                        icon={ClipboardList}
                        title="No booking requests yet"
                        description="When customers request one of your packages it will show up here."
                        className="border-0 bg-transparent py-8"
                      />
                    </div>
                  ) : (
                    <ul className="divide-y divide-border">
                      {data.recentBookings.map((booking) => (
                        <li key={booking._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {booking.customerSnapshot?.name ?? "Customer"} · {booking.packageSnapshot.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {booking.bookingCode} · {formatDate(booking.eventDate)} · {booking.guestCount} guests ·{" "}
                              {formatBDT(booking.totalAmount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <BookingStatusBadge status={booking.status} />
                            <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Right column */}
            <div className="space-y-6 lg:col-span-2">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Booking Status Distribution</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? (
                    <Skeleton className="mx-auto h-44 w-44 rounded-full" />
                  ) : (
                    <StatusDonut data={data.byStatus} />
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Payment & Revenue Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 p-5">
                  {isPending || !data ? (
                    <Skeleton className="h-32 w-full" />
                  ) : (
                    <>
                      <div className="rounded-lg bg-espresso p-4 text-cream">
                        <p className="text-[11px] font-medium tracking-[0.12em] text-cream/55 uppercase">Total revenue received</p>
                        <p className="mt-1.5 font-heading text-[1.75rem] leading-none font-semibold tabular-nums">{formatBDT(data.totalRevenue)}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-lg border border-border bg-background/60 p-3">
                          <p className="text-xs text-muted-foreground">Successful transactions</p>
                          <p className="mt-1 font-heading text-xl font-semibold tabular-nums">{data.successfulTransactions}</p>
                        </div>
                        <div className="rounded-lg border border-border bg-background/60 p-3">
                          <p className="text-xs text-muted-foreground">Pending payments</p>
                          <p className="mt-1 font-heading text-xl font-semibold tabular-nums">{formatBDT(data.awaitingPayment.amount)}</p>
                        </div>
                      </div>
                      <p className="rounded-lg bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
                        Payment status changes only after a verified online payment. Completed events waiting for
                        payment are marked as <strong>Awaiting Payment</strong> until the customer pays.
                      </p>
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/dashboard/manager/payments">
                          View Payments <ArrowRight />
                        </Link>
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
