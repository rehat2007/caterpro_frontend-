"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Eye, Flag, RotateCcw, Search, ShieldAlert, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Spinner } from "@/components/shared/spinner";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { BookingDetailsDialog } from "@/components/manager/booking-details-dialog";
import { apiGet, apiPatch, ApiError, type PaginationMeta } from "@/lib/api";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDate } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Booking, BookingStatus } from "@/types";

const STATUS_OPTIONS = Object.entries(BOOKING_STATUS_LABELS) as [BookingStatus, string][];
const ACTIVE_STATUSES: BookingStatus[] = ["pending", "confirmed", "preparing", "in_progress"];

/** Admin "Manage All Bookings": search, filters, details, issue resolution and fraud cancellation. */
export function AdminBookings() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  // Initial filters can come from links like /dashboard/admin/bookings?flagged=true
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [managerId, setManagerId] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<string>(() => searchParams.get("paymentStatus") ?? "all");
  const [status, setStatus] = useState<string>(() => searchParams.get("status") ?? "all");
  const [flaggedOnly, setFlaggedOnly] = useState<boolean>(() => searchParams.get("flagged") === "true");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const urlFlagged = searchParams.get("flagged") === "true";
    const urlPayment = searchParams.get("paymentStatus");
    if (urlFlagged) setFlaggedOnly(true);
    if (urlPayment) setPaymentStatus(urlPayment);
  }, [searchParams]);

  useEffect(() => setPage(1), [debouncedSearch, managerId, from, to, paymentStatus, status, flaggedOnly]);

  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [issueTarget, setIssueTarget] = useState<{ booking: Booking; action: "resolve" | "dismiss" } | null>(null);
  const [issueNote, setIssueNote] = useState("");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"issue" | "cancel" | null>(null);

  const managersQuery = useQuery({
    queryKey: ["admin-managers-options"],
    queryFn: () => apiGet<{ id: string; name: string; business: { businessName: string } | null }[]>("/admin/managers?limit=50").then((res) => res.data),
    staleTime: 5 * 60_000,
  });

  const queryString = [
    `page=${page}`,
    "limit=8",
    debouncedSearch.trim() ? `search=${encodeURIComponent(debouncedSearch.trim())}` : "",
    managerId !== "all" ? `managerId=${managerId}` : "",
    from ? `from=${from}` : "",
    to ? `to=${to}` : "",
    paymentStatus !== "all" ? `paymentStatus=${paymentStatus}` : "",
    status !== "all" ? `status=${status}` : "",
    flaggedOnly ? "flagged=true" : "",
  ]
    .filter(Boolean)
    .join("&");

  const bookingsQuery = useQuery({
    queryKey: ["admin-bookings", queryString],
    queryFn: () =>
      apiGet<Booking[]>(`/admin/bookings?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });
  const bookings = bookingsQuery.data?.items ?? [];
  const meta = bookingsQuery.data?.meta;
  const hasFilters = Boolean(debouncedSearch.trim() || managerId !== "all" || from || to || paymentStatus !== "all" || status !== "all" || flaggedOnly);

  function clearFilters() {
    setSearch("");
    setManagerId("all");
    setFrom("");
    setTo("");
    setPaymentStatus("all");
    setStatus("all");
    setFlaggedOnly(false);
  }

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["admin-bookings"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    queryClient.invalidateQueries({ queryKey: ["admin-transactions-summary"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  async function handleIssueAction() {
    if (!issueTarget) return;
    setBusy("issue");
    setDialogError(null);
    try {
      await apiPatch(`/admin/bookings/${issueTarget.booking._id}/issue`, {
        action: issueTarget.action,
        note: issueNote.trim(),
      });
      toast.success(issueTarget.action === "resolve" ? "Issue resolved" : "Issue dismissed", {
        description: "The customer and catering manager have been notified.",
      });
      refresh();
      setIssueTarget(null);
      setDetailBooking(null);
      setIssueNote("");
    } catch (error) {
      setDialogError(error instanceof ApiError ? error.message : "Could not update the issue.");
    } finally {
      setBusy(null);
    }
  }

  async function handleCancelBooking() {
    if (!cancelTarget) return;
    if (cancelReason.trim().length < 5) {
      setDialogError("Please give a short reason (at least 5 characters).");
      return;
    }
    setBusy("cancel");
    setDialogError(null);
    try {
      await apiPatch(`/admin/bookings/${cancelTarget._id}/cancel`, { reason: cancelReason.trim() });
      toast.success("Booking cancelled", { description: "The customer and manager have been notified with the reason." });
      refresh();
      setCancelTarget(null);
      setDetailBooking(null);
      setCancelReason("");
    } catch (error) {
      setDialogError(error instanceof ApiError ? error.message : "Could not cancel this booking.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage All Bookings"
        description="Search and filter every booking on CaterPro, inspect full details, resolve reported issues and cancel fraudulent or inappropriate bookings."
      />

      <Card className="mb-6 gap-0 py-0">
        <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" placeholder="Search by customer name..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-9 w-full pl-9" />
          </div>
          <Select value={managerId} onValueChange={setManagerId}>
            <SelectTrigger className="h-9 w-full" aria-label="Filter by manager"><SelectValue placeholder="Catering Manager" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All managers</SelectItem>
              {(managersQuery.data ?? []).map((manager) => (
                <SelectItem key={manager.id} value={manager.id}>
                  {manager.business?.businessName ?? manager.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="h-9 w-full" aria-label="Filter by booking status"><SelectValue placeholder="Booking status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All booking statuses</SelectItem>
              {STATUS_OPTIONS.map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={paymentStatus} onValueChange={setPaymentStatus}>
            <SelectTrigger className="h-9 w-full" aria-label="Filter by payment status"><SelectValue placeholder="Payment" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All payment statuses</SelectItem>
              <SelectItem value="unpaid">Unpaid / Awaiting Payment</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3">
            <Label htmlFor="flagged-only" className="text-xs font-medium">Flagged issues only</Label>
            <Switch id="flagged-only" checked={flaggedOnly} onCheckedChange={setFlaggedOnly} />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <div className="flex-1">
              <Label htmlFor="event-from" className="text-[11px] text-muted-foreground">Event date from</Label>
              <Input id="event-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 h-9" />
            </div>
            <div className="flex-1">
              <Label htmlFor="event-to" className="text-[11px] text-muted-foreground">to</Label>
              <Input id="event-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 h-9" />
            </div>
          </div>
          {hasFilters ? (
            <Button variant="ghost" className="h-9 w-fit" onClick={clearFilters}>
              <RotateCcw /> Clear filters
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">
            {bookingsQuery.data ? `${meta?.total ?? 0} booking${(meta?.total ?? 0) === 1 ? "" : "s"} found` : "Bookings"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {bookingsQuery.isPending ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : bookingsQuery.isError ? (
            <div className="p-5"><ErrorState title="Couldn't load bookings" onRetry={() => bookingsQuery.refetch()} /></div>
          ) : bookings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ShieldAlert}
                title={flaggedOnly ? "No flagged bookings" : "No bookings match these filters"}
                description={flaggedOnly ? "When a customer or manager reports an issue it will appear here for review." : "Try clearing some filters to see more bookings."}
                action={hasFilters ? <Button variant="outline" onClick={clearFilters}>Clear filters</Button> : undefined}
                className="border-0 bg-transparent"
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto xl:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Customer</TableHead>
                      <TableHead>Catering Manager</TableHead>
                      <TableHead>Package</TableHead>
                      <TableHead>Event Date</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead className="pr-5 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow key={booking._id}>
                        <TableCell className="pl-5">
                          <p className="font-medium">{booking.customerSnapshot?.name ?? "Customer"}</p>
                          <p className="font-mono text-xs text-muted-foreground">{booking.bookingCode}</p>
                        </TableCell>
                        <TableCell className="max-w-[140px] truncate text-sm">{booking.managerSnapshot?.businessName ?? "—"}</TableCell>
                        <TableCell className="max-w-[170px] truncate text-sm">{booking.packageSnapshot.name}</TableCell>
                        <TableCell className="text-sm whitespace-nowrap">{formatDate(booking.eventDate)}</TableCell>
                        <TableCell className="text-right font-medium whitespace-nowrap">{formatBDT(booking.totalAmount)}</TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <BookingStatusBadge status={booking.status} />
                            {booking.issue?.isFlagged && booking.issue.status !== "none" ? (
                              <Badge
                                className={
                                  booking.issue.status === "open"
                                    ? "w-fit gap-1 border-0 bg-red-100 text-red-700 hover:bg-red-100"
                                    : "w-fit gap-1 border-0 bg-stone-200 text-stone-700 hover:bg-stone-200"
                                }
                              >
                                <Flag className="size-3" /> {booking.issue.status === "open" ? "Issue open" : booking.issue.status === "resolved" ? "Resolved" : "Dismissed"}
                              </Badge>
                            ) : null}
                          </div>
                        </TableCell>
                        <TableCell>
                          <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Button variant="outline" size="sm" onClick={() => setDetailBooking(booking)}>
                            <Eye /> View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile / tablet cards */}
              <ul className="divide-y divide-border xl:hidden">
                {bookings.map((booking) => (
                  <li key={booking._id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{booking.customerSnapshot?.name} · {booking.packageSnapshot.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">{booking.bookingCode}</p>
                      </div>
                      <p className="font-semibold whitespace-nowrap">{formatBDT(booking.totalAmount)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {booking.managerSnapshot?.businessName} · {formatDate(booking.eventDate)} · {booking.guestCount} guests
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <BookingStatusBadge status={booking.status} />
                      <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                      {booking.issue?.isFlagged && booking.issue.status === "open" ? (
                        <Badge className="gap-1 border-0 bg-red-100 text-red-700 hover:bg-red-100"><Flag className="size-3" /> Issue open</Badge>
                      ) : null}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setDetailBooking(booking)}>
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

      {/* Booking details + moderation actions */}
      <BookingDetailsDialog
        booking={detailBooking}
        open={Boolean(detailBooking)}
        onOpenChange={(open) => !open && setDetailBooking(null)}
        footer={
          detailBooking ? (
            <>
              {detailBooking.issue?.status === "open" ? (
                <>
                  <Button
                    variant="outline"
                    className="text-destructive hover:text-destructive"
                    onClick={() => { setDialogError(null); setIssueNote(""); setIssueTarget({ booking: detailBooking, action: "dismiss" }); }}
                  >
                    <XCircle /> Dismiss Issue
                  </Button>
                  <Button
                    onClick={() => { setDialogError(null); setIssueNote(""); setIssueTarget({ booking: detailBooking, action: "resolve" }); }}
                  >
                    <CheckCircle2 /> Resolve Issue
                  </Button>
                </>
              ) : null}
              {ACTIVE_STATUSES.includes(detailBooking.status) ? (
                <Button
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => { setDialogError(null); setCancelReason(""); setCancelTarget(detailBooking); }}
                >
                  <ShieldAlert /> Cancel Booking
                </Button>
              ) : null}
            </>
          ) : undefined
        }
      />

      {/* Resolve / dismiss issue dialog */}
      <Dialog open={Boolean(issueTarget)} onOpenChange={(open) => { if (!open && busy !== "issue") setIssueTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              {issueTarget?.action === "resolve" ? "Resolve reported issue" : "Dismiss reported issue"}
            </DialogTitle>
            <DialogDescription>
              Booking {issueTarget?.booking.bookingCode}: “{issueTarget?.booking.issue?.reason}”
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="issue-note">Resolution note (optional)</Label>
            <Textarea
              id="issue-note"
              rows={3}
              placeholder="This note is shown to the customer and the catering manager."
              value={issueNote}
              onChange={(event) => setIssueNote(event.target.value)}
            />
          </div>

          {dialogError ? (
            <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">{dialogError}</p>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIssueTarget(null)} disabled={busy === "issue"}>Cancel</Button>
            <Button onClick={handleIssueAction} disabled={busy === "issue"}>
              {busy === "issue" ? <Spinner /> : issueTarget?.action === "resolve" ? <CheckCircle2 /> : <XCircle />}
              {issueTarget?.action === "resolve" ? "Mark as Resolved" : "Dismiss Issue"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel booking dialog (admin / fraud) */}
      <Dialog open={Boolean(cancelTarget)} onOpenChange={(open) => { if (!open && busy !== "cancel") setCancelTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Cancel this booking?</DialogTitle>
            <DialogDescription>
              Booking {cancelTarget?.bookingCode} ({cancelTarget?.customerSnapshot?.name} · {cancelTarget?.packageSnapshot.name}) will be
              cancelled immediately. Use this for inappropriate or fraudulent bookings — both the customer and the
              catering manager are notified with your reason.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">Reason for cancellation</Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              placeholder="e.g. Duplicate booking created by mistake, or suspected fraudulent activity..."
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
            />
          </div>

          {dialogError ? (
            <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">{dialogError}</p>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelTarget(null)} disabled={busy === "cancel"}>Keep Booking</Button>
            <Button className="bg-destructive text-white hover:bg-destructive/90" onClick={handleCancelBooking} disabled={busy === "cancel"}>
              {busy === "cancel" ? <Spinner /> : <ShieldAlert />} Cancel Booking
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
