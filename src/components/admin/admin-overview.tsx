"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  Package,
  PartyPopper,
  ShieldAlert,
  UserRound,
  Users,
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
import { ErrorState } from "@/components/shared/error-state";
import { apiGet } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { buildMonthlySeries } from "@/lib/chart";
import type { Booking } from "@/types";

interface AdminStats {
  totalCustomers: number;
  totalManagers: number;
  totalPackages: number;
  totalBookings: number;
  pendingRequests: number;
  confirmedBookings: number;
  completedEvents: number;
  flaggedIssues: number;
  totalRevenue: number;
  successfulTransactions: number;
  awaitingPayment: { count: number; amount: number };
  byStatus: { status: string; count: number }[];
  monthlyRevenue: { month: string; revenue: number; count: number }[];
  popularPackages: { packageId: string; name: string; bookings: number; revenue: number }[];
  topManagers: { managerId: string; name: string; bookings: number; completed: number; revenue: number }[];
  recentBookings: Booking[];
}

/** Admin overview: platform KPIs, revenue chart, status donut, top lists, recent activity. */
export function AdminOverview() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => apiGet<AdminStats>("/admin/stats").then((res) => res.data),
  });

  const revenueSeries = buildMonthlySeries(
    (data?.monthlyRevenue ?? []).map((row) => ({ month: row.month, value: row.revenue })),
    6
  );
  const maxPopular = Math.max(1, ...(data?.popularPackages ?? []).map((p) => p.bookings));

  return (
    <div>
      <PageHeader
        title="Admin Overview"
        description="Platform-wide statistics for customers, catering managers, packages, bookings and revenue."
      />

      {isError ? (
        <ErrorState title="Couldn't load platform statistics" onRetry={() => refetch()} />
      ) : (
        <>
          {/* Flagged issue alert */}
          {data && data.flaggedIssues > 0 ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3.5">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-red-100 text-destructive">
                  <ShieldAlert className="size-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-red-800">
                    {data.flaggedIssues} reported booking {data.flaggedIssues === 1 ? "issue needs" : "issues need"} your attention
                  </p>
                  <p className="text-xs text-red-700">Review the flagged bookings and resolve or dismiss each report.</p>
                </div>
              </div>
              <Button asChild size="sm" variant="destructive">
                <Link href="/dashboard/admin/bookings?flagged=true">
                  Review Issues <ArrowRight />
                </Link>
              </Button>
            </div>
          ) : null}

          {/* 6 KPI cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {isPending || !data ? (
              Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="h-[104px] w-full rounded-xl" />)
            ) : (
              <>
                <StatCard title="Total Registered Customers" value={data.totalCustomers} icon={UserRound} iconClassName="bg-sky-50 text-sky-700" />
                <StatCard title="Total Catering Managers" value={data.totalManagers} icon={Users} iconClassName="bg-indigo-50 text-indigo-700" />
                <StatCard title="Total Catering Packages" value={data.totalPackages} icon={Package} hint={`${data.awaitingPayment.count} completed bookings awaiting payment`} iconClassName="bg-accent text-saffron" />
                <StatCard title="Total Bookings" value={data.totalBookings} icon={CalendarCheck2} hint={`${data.pendingRequests} pending · ${data.confirmedBookings} confirmed`} iconClassName="bg-amber-50 text-amber-700" />
                <StatCard title="Total Completed Events" value={data.completedEvents} icon={PartyPopper} iconClassName="bg-emerald-50 text-emerald-700" />
                <StatCard title="Total Revenue Received" value={formatBDT(data.totalRevenue)} icon={Wallet} hint={`${data.successfulTransactions} successful transactions`} iconClassName="bg-violet-50 text-violet-700" />
              </>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-5">
            <div className="space-y-6 lg:col-span-3">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Monthly Revenue (last 6 months)</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? <Skeleton className="h-56 w-full" /> : <MonthlyBarChart data={revenueSeries} emptyLabel="No revenue recorded yet." />}
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Most Popular Packages</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? (
                    <Skeleton className="h-32 w-full" />
                  ) : data.popularPackages.length === 0 ? (
                    <p className="py-8 text-center text-sm text-muted-foreground">No booking data yet.</p>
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
                            <div className="h-full rounded-full bg-paprika" style={{ width: `${Math.round((pkg.bookings / maxPopular) * 100)}%` }} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Recent Bookings</CardTitle>
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/dashboard/admin/bookings">
                      View all <ArrowRight />
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  {isPending || !data ? (
                    <div className="space-y-3 p-5">
                      {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-10 w-full" />
                      ))}
                    </div>
                  ) : (
                    <ul className="divide-y divide-border">
                      {data.recentBookings.map((booking) => (
                        <li key={booking._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {booking.bookingCode} · {booking.customerSnapshot?.name} · {booking.packageSnapshot.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(booking.eventDate)} · {booking.guestCount} guests · {formatBDT(booking.totalAmount)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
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

            <div className="space-y-6 lg:col-span-2">
              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Booking Status Distribution</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? <Skeleton className="mx-auto h-44 w-44 rounded-full" /> : <StatusDonut data={data.byStatus} emptyLabel="No bookings on the platform yet." />}
                </CardContent>
              </Card>

              <Card className="gap-0 py-0">
                <CardHeader className="border-b border-border px-5 py-4">
                  <CardTitle className="text-base">Top Catering Managers</CardTitle>
                </CardHeader>
                <CardContent className="p-5">
                  {isPending || !data ? (
                    <Skeleton className="h-28 w-full" />
                  ) : data.topManagers.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">No managers with bookings yet.</p>
                  ) : (
                    <ol className="space-y-3">
                      {data.topManagers.map((manager, index) => (
                        <li key={manager.managerId} className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent font-heading text-xs font-semibold text-espresso">
                              {index + 1}
                            </span>
                            <span className="truncate font-medium">{manager.name}</span>
                          </span>
                          <span className="shrink-0 text-right text-xs text-muted-foreground">
                            {manager.bookings} bookings
                            <span className="block font-medium text-foreground">{formatBDT(manager.revenue)}</span>
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </CardContent>
              </Card>

              <Card className="gap-0 bg-espresso py-0 text-cream">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 text-saffron">
                    <AlertTriangle className="size-4" />
                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase">Awaiting payment</p>
                  </div>
                  <p className="mt-2 font-heading text-[1.7rem] leading-none font-semibold tabular-nums">
                    {data ? formatBDT(data.awaitingPayment.amount) : "—"}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-cream/60">
                    {data?.awaitingPayment.count ?? 0} completed bookings have not been paid by the customer yet.
                  </p>
                  <Button asChild size="sm" className="mt-4 bg-saffron text-espresso hover:bg-saffron/90">
                    <Link href="/dashboard/admin/bookings?paymentStatus=unpaid">
                      View unpaid bookings <CalendarDays />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
