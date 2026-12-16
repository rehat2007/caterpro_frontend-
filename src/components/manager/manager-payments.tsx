"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Clock, Eye, ReceiptText, Wallet, XCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { TransactionStatusBadge } from "@/components/shared/status-badge";
import { BookingDetailsDialog } from "@/components/manager/booking-details-dialog";
import { apiGet, type PaginationMeta } from "@/lib/api";
import { TRANSACTION_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import type { Booking, Transaction, TransactionStatus } from "@/types";

interface PaymentsSummary {
  totalReceived: number;
  successfulTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  awaitingPayment: { count: number; amount: number };
}

/** Manager "Payments & Revenue": revenue summary, transactions list, awaiting-payment events. */
export function ManagerPayments() {
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setPage(1);
  }, [status]);

  const queryString = `page=${page}&limit=8${status !== "all" ? `&status=${status}` : ""}`;
  const paymentsQuery = useQuery({
    queryKey: ["manager-payments", queryString],
    queryFn: () =>
      apiGet<Transaction[]>(`/manager/payments?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as (PaginationMeta & { summary?: PaymentsSummary }) | undefined,
      })),
    placeholderData: keepPreviousData,
  });

  // Completed events still waiting for the customer's payment.
  const completedEventsQuery = useQuery({
    queryKey: ["manager-events", "completed"],
    queryFn: () => apiGet<Booking[]>("/manager/events?scope=completed").then((res) => res.data),
  });
  const awaitingBookings = (completedEventsQuery.data ?? []).filter((b) => b.paymentStatus === "unpaid");

  const transactions = paymentsQuery.data?.items ?? [];
  const meta = paymentsQuery.data?.meta;
  const summary = meta?.summary;

  return (
    <div>
      <PageHeader
        title="Payments & Revenue"
        description="Track every transaction for your bookings, see received revenue and follow up on completed events awaiting payment."
      />

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {paymentsQuery.isPending || !summary ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-[104px] w-full rounded-xl" />)
        ) : (
          <>
            <StatCard title="Total Revenue Received" value={formatBDT(summary.totalReceived)} icon={Wallet} iconClassName="bg-emerald-100 text-emerald-700" hint="From verified payments only" />
            <StatCard title="Successful Transactions" value={summary.successfulTransactions} icon={CheckCircle2} iconClassName="bg-accent text-saffron" />
            <StatCard title="Awaiting Payment" value={formatBDT(summary.awaitingPayment.amount)} icon={Clock} hint={`${summary.awaitingPayment.count} completed ${summary.awaitingPayment.count === 1 ? "event" : "events"}`} iconClassName="bg-amber-100 text-amber-700" />
            <StatCard title="Incomplete Attempts" value={summary.pendingTransactions + summary.failedTransactions} icon={XCircle} hint={`${summary.pendingTransactions} pending · ${summary.failedTransactions} failed`} iconClassName="bg-stone-200 text-stone-700" />
          </>
        )}
      </div>

      {/* Completed bookings awaiting payment */}
      <Card className="mt-6 gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">Completed Bookings Awaiting Customer Payment</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {completedEventsQuery.isPending ? (
            <div className="space-y-3 p-5">
              {[0, 1].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : awaitingBookings.length === 0 ? (
            <p className="px-5 py-6 text-sm text-muted-foreground">
              No completed bookings are awaiting payment right now.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {awaitingBookings.map((booking) => (
                <li key={booking._id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {booking.bookingCode} · {booking.customerSnapshot?.name} · {booking.packageSnapshot.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Event on {formatDate(booking.eventDate)} · {booking.guestCount} guests
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">{formatBDT(booking.totalAmount)}</span>
                    <Button variant="outline" size="sm" onClick={() => setDetailBooking(booking)}>
                      <Eye /> View
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Transactions */}
      <Card className="mt-6 gap-0 py-0">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Transaction History</CardTitle>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-9 w-full sm:w-[180px]" aria-label="Filter transactions by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {(Object.keys(TRANSACTION_STATUS_LABELS) as TransactionStatus[]).map((value) => (
                <SelectItem key={value} value={value}>
                  {TRANSACTION_STATUS_LABELS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>

        <CardContent className="p-0">
          {paymentsQuery.isPending ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : paymentsQuery.isError ? (
            <div className="p-5">
              <ErrorState title="Couldn't load payments" onRetry={() => paymentsQuery.refetch()} />
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ReceiptText}
                title="No transactions found"
                description="Customers pay after their event is completed. Payment records will appear here once they do."
                className="border-0 bg-transparent"
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Transaction ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Booking</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="pr-5 text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((tx) => (
                      <TableRow key={tx._id}>
                        <TableCell className="pl-5 font-mono text-xs">{tx.transactionId}</TableCell>
                        <TableCell>{tx.customerName || "—"}</TableCell>
                        <TableCell className="font-mono text-xs">{tx.bookingCode || "—"}</TableCell>
                        <TableCell className="text-right font-medium whitespace-nowrap">
                          {formatBDT(tx.amountBDT)}
                          {tx.chargedAmountUsd ? (
                            <p className="text-xs font-normal text-muted-foreground">${tx.chargedAmountUsd.toFixed(2)} USD</p>
                          ) : null}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">Stripe Checkout</TableCell>
                        <TableCell>
                          <TransactionStatusBadge status={tx.status} />
                        </TableCell>
                        <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                          {formatDateTime(tx.paidAt ?? tx.createdAt)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Button variant="outline" size="sm" onClick={() => setDetailTx(tx)}>
                            <Eye /> View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <ul className="divide-y divide-border lg:hidden">
                {transactions.map((tx) => (
                  <li key={tx._id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs">{tx.transactionId}</p>
                        <p className="mt-0.5 text-sm font-medium">
                          {tx.customerName || "Customer"} · {tx.bookingCode}
                        </p>
                      </div>
                      <TransactionStatusBadge status={tx.status} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{formatDateTime(tx.paidAt ?? tx.createdAt)}</span>
                      <span className="font-semibold">{formatBDT(tx.amountBDT)}</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setDetailTx(tx)}>
                      <Eye /> View details
                    </Button>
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

      {/* Transaction details dialog */}
      <Dialog open={Boolean(detailTx)} onOpenChange={(open) => !open && setDetailTx(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Transaction Details</DialogTitle>
            <DialogDescription>Payment record for booking {detailTx?.bookingCode || "—"}</DialogDescription>
          </DialogHeader>
          {detailTx ? (
            <dl className="space-y-2.5 text-sm">
              {[
                ["Transaction ID", detailTx.transactionId],
                ["Booking code", detailTx.bookingCode || "—"],
                ["Package", detailTx.packageName || "—"],
                ["Customer", detailTx.customerName || "—"],
                ["Amount (BDT)", formatBDT(detailTx.amountBDT)],
                ["Charged via Stripe", `$${Number(detailTx.chargedAmountUsd ?? 0).toFixed(2)} USD`],
                ["Exchange rate", detailTx.exchangeRate ? `${detailTx.exchangeRate} BDT / USD` : "—"],
                ["Method", "Stripe Checkout"],
                ["Created", formatDateTime(detailTx.createdAt)],
                ["Paid at", detailTx.paidAt ? formatDateTime(detailTx.paidAt) : "—"],
                ["Failure reason", detailTx.failureReason || "—"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 border-b border-border pb-2 last:border-0">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-medium break-all">{value}</dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 pt-1">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <TransactionStatusBadge status={detailTx.status} />
                </dd>
              </div>
            </dl>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Awaiting-payment booking details */}
      <BookingDetailsDialog
        booking={detailBooking}
        open={Boolean(detailBooking)}
        onOpenChange={(open) => !open && setDetailBooking(null)}
      />
    </div>
  );
}
