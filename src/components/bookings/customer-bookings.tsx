"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarCheck2, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { BookingStatusBadge, PaymentStatusBadge, TransactionStatusBadge } from "@/components/shared/status-badge";
import { apiGet, type PaginationMeta } from "@/lib/api";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import type { Booking, BookingStatus, Transaction } from "@/types";

const STATUS_OPTIONS = Object.entries(BOOKING_STATUS_LABELS) as [BookingStatus, string][];

/** Customer "My Bookings" page: bookings list with filters + payment history tab. */
export function CustomerBookings() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");

  const [status, setStatus] = useState<string>(
    initialStatus && STATUS_OPTIONS.some(([value]) => value === initialStatus) ? initialStatus : "all"
  );
  const [page, setPage] = useState(1);

  // Keep the filter in sync when arriving from a link like /bookings?status=completed
  useEffect(() => {
    const fromUrl = searchParams.get("status");
    if (fromUrl && STATUS_OPTIONS.some(([value]) => value === fromUrl)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync with the ?status= URL param
      setStatus(fromUrl);
      setPage(1);
    }
  }, [searchParams]);

  const queryString = `page=${page}&limit=8${status !== "all" ? `&status=${status}` : ""}`;
  const bookingsQuery = useQuery({
    queryKey: ["bookings", queryString],
    queryFn: () =>
      apiGet<Booking[]>(`/bookings/my?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });

  const paymentsQuery = useQuery({
    queryKey: ["my-payments"],
    queryFn: () => apiGet<Transaction[]>("/payments/my").then((res) => res.data),
  });

  const bookings = bookingsQuery.data?.items ?? [];
  const meta = bookingsQuery.data?.meta;

  return (
    <div>
      <PageHeader
        title="My Bookings"
        description="Track every catering request, follow event progress and manage your payments."
      />

      <Tabs defaultValue="bookings">
        <TabsList className="mb-5">
          <TabsTrigger value="bookings">
            <CalendarCheck2 /> My Bookings
          </TabsTrigger>
          <TabsTrigger value="payments">
            <ReceiptText /> Payment History
          </TabsTrigger>
        </TabsList>

        {/* ---------------- BOOKINGS TAB ---------------- */}
        <TabsContent value="bookings">
          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base">Booking Requests & Events</CardTitle>
              <Select
                value={status}
                onValueChange={(value) => {
                  setStatus(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="h-9 w-full sm:w-[190px]" aria-label="Filter by booking status">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {STATUS_OPTIONS.map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardHeader>

            <CardContent className="p-0">
              {bookingsQuery.isPending ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : bookingsQuery.isError ? (
                <div className="p-5">
                  <ErrorState title="Couldn't load your bookings" onRetry={() => bookingsQuery.refetch()} />
                </div>
              ) : bookings.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={CalendarCheck2}
                    title={status === "all" ? "No bookings yet" : `No ${BOOKING_STATUS_LABELS[status as BookingStatus]?.toLowerCase() ?? ""} bookings`}
                    description={
                      status === "all"
                        ? "When you request a catering package it will appear here with live status updates."
                        : "Try a different status filter to see your other bookings."
                    }
                    action={
                      status === "all" ? (
                        <Button asChild>
                          <Link href="/dashboard/customer/packages">Explore Packages</Link>
                        </Button>
                      ) : (
                        <Button variant="outline" onClick={() => { setStatus("all"); setPage(1); }}>
                          Show all bookings
                        </Button>
                      )
                    }
                    className="border-0 bg-transparent"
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
                          <TableHead>Event Date</TableHead>
                          <TableHead>Guests</TableHead>
                          <TableHead className="text-right">Total Amount</TableHead>
                          <TableHead>Booking Status</TableHead>
                          <TableHead>Payment</TableHead>
                          <TableHead className="pr-5 text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bookings.map((booking) => (
                          <TableRow key={booking._id}>
                            <TableCell className="pl-5">
                              <p className="max-w-[200px] truncate font-medium">{booking.packageSnapshot.name}</p>
                              <p className="text-xs text-muted-foreground">{booking.bookingCode}</p>
                            </TableCell>
                            <TableCell className="whitespace-nowrap">
                              {formatDate(booking.eventDate)}
                              <p className="text-xs text-muted-foreground">{booking.eventType}</p>
                            </TableCell>
                            <TableCell>{booking.guestCount}</TableCell>
                            <TableCell className="text-right font-medium whitespace-nowrap">
                              {formatBDT(booking.totalAmount)}
                            </TableCell>
                            <TableCell>
                              <BookingStatusBadge status={booking.status} />
                            </TableCell>
                            <TableCell>
                              <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                            </TableCell>
                            <TableCell className="pr-5 text-right">
                              <Button asChild variant="outline" size="sm">
                                <Link href={`/dashboard/customer/bookings/${booking._id}`}>View Details</Link>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Mobile cards */}
                  <ul className="divide-y divide-border md:hidden">
                    {bookings.map((booking) => (
                      <li key={booking._id} className="space-y-2.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{booking.packageSnapshot.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {booking.bookingCode} · {formatDate(booking.eventDate)} · {booking.guestCount} guests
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
                            <Link href={`/dashboard/customer/bookings/${booking._id}`}>View Details</Link>
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {meta && meta.totalPages > 1 ? (
                <div className="border-t border-border py-4">
                  <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------- PAYMENT HISTORY TAB ---------------- */}
        <TabsContent value="payments">
          <Card className="gap-0 py-0">
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="text-base">Payment History</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {paymentsQuery.isPending ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              ) : paymentsQuery.isError ? (
                <div className="p-5">
                  <ErrorState title="Couldn't load payment history" onRetry={() => paymentsQuery.refetch()} />
                </div>
              ) : (paymentsQuery.data ?? []).length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={ReceiptText}
                    title="No payments yet"
                    description="Once your event is completed you can pay the full amount online. Your receipts will appear here."
                    className="border-0 bg-transparent"
                  />
                </div>
              ) : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-5">Transaction ID</TableHead>
                          <TableHead>Booking</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="pr-5">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {paymentsQuery.data!.map((tx) => (
                          <TableRow key={tx._id}>
                            <TableCell className="pl-5 font-mono text-xs">{tx.transactionId}</TableCell>
                            <TableCell>{tx.bookingCode || "—"}</TableCell>
                            <TableCell className="text-right font-medium whitespace-nowrap">
                              {formatBDT(tx.amountBDT)}
                              {tx.chargedAmountUsd ? (
                                <p className="text-xs font-normal text-muted-foreground">
                                  ${tx.chargedAmountUsd.toFixed(2)} USD charged
                                </p>
                              ) : null}
                            </TableCell>
                            <TableCell>
                              <TransactionStatusBadge status={tx.status} />
                            </TableCell>
                            <TableCell className="pr-5 whitespace-nowrap text-sm text-muted-foreground">
                              {formatDateTime(tx.paidAt ?? tx.createdAt)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <ul className="divide-y divide-border md:hidden">
                    {paymentsQuery.data!.map((tx) => (
                      <li key={tx._id} className="space-y-1.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-mono text-xs">{tx.transactionId}</p>
                          <TransactionStatusBadge status={tx.status} />
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{tx.bookingCode || "—"}</span>
                          <span className="font-semibold">{formatBDT(tx.amountBDT)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{formatDateTime(tx.paidAt ?? tx.createdAt)}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
