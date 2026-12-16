"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, Eye, ReceiptText, RotateCcw, Search, Wallet, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { apiGet, type PaginationMeta } from "@/lib/api";
import { TRANSACTION_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDateTime } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Transaction, TransactionStatus } from "@/types";

interface TransactionsSummary {
  totalRevenue: number;
  successfulTransactions: number;
  totalTransactions: number;
  byStatus: Record<string, { count: number; amount: number }>;
  awaitingPayment: { count: number; amount: number };
}

/** Admin "Manage Transactions": platform revenue summary + all payment attempts. */
export function AdminTransactions() {
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [page, setPage] = useState(1);
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);

  const summaryQuery = useQuery({
    queryKey: ["admin-transactions-summary"],
    queryFn: () => apiGet<TransactionsSummary>("/admin/transactions/summary").then((res) => res.data),
  });
  const summary = summaryQuery.data;

  const queryString = [
    `page=${page}`,
    "limit=10",
    status !== "all" ? `status=${status}` : "",
    debouncedSearch.trim() ? `search=${encodeURIComponent(debouncedSearch.trim())}` : "",
  ]
    .filter(Boolean)
    .join("&");

  const transactionsQuery = useQuery({
    queryKey: ["admin-transactions", queryString],
    queryFn: () =>
      apiGet<Transaction[]>(`/admin/transactions?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });

  const transactions = transactionsQuery.data?.items ?? [];
  const meta = transactionsQuery.data?.meta;
  const hasFilters = status !== "all" || Boolean(search.trim());

  const failedCount = summary?.byStatus.failed?.count ?? 0;
  const pendingCount = summary?.byStatus.pending?.count ?? 0;

  return (
    <div>
      <PageHeader
        title="Manage Transactions"
        description="Monitor every payment attempt on CaterPro — successful, pending, failed and refunded."
      />

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryQuery.isPending || !summary ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-[104px] w-full rounded-xl" />)
        ) : (
          <>
            <StatCard title="Total Platform Revenue" value={formatBDT(summary.totalRevenue)} icon={Wallet} iconClassName="bg-emerald-100 text-emerald-700" hint="Verified payments only" />
            <StatCard title="Successful Transactions" value={summary.successfulTransactions} icon={CheckCircle2} iconClassName="bg-accent text-saffron" hint={`of ${summary.totalTransactions} total attempts`} />
            <StatCard title="Awaiting Customer Payment" value={formatBDT(summary.awaitingPayment.amount)} icon={Clock} iconClassName="bg-amber-100 text-amber-700" hint={`${summary.awaitingPayment.count} completed bookings unpaid`} />
            <StatCard title="Pending / Failed Attempts" value={`${pendingCount} / ${failedCount}`} icon={XCircle} iconClassName="bg-stone-200 text-stone-700" hint="Incomplete checkout attempts" />
          </>
        )}
      </div>

      <Card className="mt-6 gap-0 py-0">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="text-base">All Transactions</CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search transaction ID, booking or customer..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className="h-9 w-full pl-9 sm:w-[290px]"
              />
            </div>
            <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
              <SelectTrigger className="h-9 w-full sm:w-[170px]" aria-label="Filter transactions by status">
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
            {hasFilters ? (
              <Button variant="ghost" size="sm" className="h-9" onClick={() => { setSearch(""); setStatus("all"); }}>
                <RotateCcw /> Clear
              </Button>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {transactionsQuery.isPending ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : transactionsQuery.isError ? (
            <div className="p-5">
              <ErrorState title="Couldn't load transactions" onRetry={() => transactionsQuery.refetch()} />
            </div>
          ) : transactions.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ReceiptText}
                title="No transactions found"
                description={hasFilters ? "Try a different search or status filter." : "Payments made by customers will appear here."}
                className="border-0 bg-transparent"
              />
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Transaction ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Catering Manager</TableHead>
                      <TableHead>Booking</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="pr-5 text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((tx) => (
                      <TableRow key={tx._id}>
                        <TableCell className="pl-5 font-mono text-xs">{tx.transactionId}</TableCell>
                        <TableCell>{tx.customerName || "—"}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">Catering Manager</TableCell>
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

              <ul className="divide-y divide-border lg:hidden">
                {transactions.map((tx) => (
                  <li key={tx._id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs">{tx.transactionId}</p>
                        <p className="mt-0.5 text-sm font-medium">{tx.customerName || "Customer"} · {tx.bookingCode}</p>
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

      {/* Transaction detail dialog */}
      <Dialog open={Boolean(detailTx)} onOpenChange={(open) => !open && setDetailTx(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Transaction Details</DialogTitle>
            <DialogDescription>{detailTx?.transactionId}</DialogDescription>
          </DialogHeader>
          {detailTx ? (
            <dl className="space-y-2.5 text-sm">
              {[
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
    </div>
  );
}
