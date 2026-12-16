"use client";

import { useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ClipboardList, Eye, Search, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

const STATUS_OPTIONS: [string, string][] = [
  ["pending", "Pending"],
  ["confirmed", "Confirmed"],
  ["rejected", "Rejected"],
  ["cancelled", "Cancelled"],
  ["completed", "Completed"],
  ["all", "All statuses"],
];

/** Manager "Booking Requests": review, accept or reject pending requests. */
export function ManagerBookings() {
  const queryClient = useQueryClient();

  const [status, setStatus] = useState("pending");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [page, setPage] = useState(1);

  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [acceptTarget, setAcceptTarget] = useState<Booking | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"accept" | "reject" | null>(null);

  const queryString = [
    `page=${page}`,
    "limit=8",
    status !== "all" ? `status=${status}` : "",
    debouncedSearch.trim() ? `search=${encodeURIComponent(debouncedSearch.trim())}` : "",
  ]
    .filter(Boolean)
    .join("&");

  const bookingsQuery = useQuery({
    queryKey: ["manager-bookings", queryString],
    queryFn: () =>
      apiGet<Booking[]>(`/manager/bookings?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });

  const bookings = bookingsQuery.data?.items ?? [];
  const meta = bookingsQuery.data?.meta;

  function refreshRelated() {
    queryClient.invalidateQueries({ queryKey: ["manager-bookings"] });
    queryClient.invalidateQueries({ queryKey: ["manager-stats"] });
    queryClient.invalidateQueries({ queryKey: ["manager-events"] });
    queryClient.invalidateQueries({ queryKey: ["manager-payments"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  async function handleAccept() {
    if (!acceptTarget) return;
    setBusy("accept");
    try {
      const response = await apiPatch<Booking>(`/manager/bookings/${acceptTarget._id}/accept`);
      toast.success("Booking accepted!", {
        description: `${response.data.bookingCode} is now confirmed. The customer has been notified.`,
      });
      refreshRelated();
      setAcceptTarget(null);
      setDetailBooking(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not accept this booking.");
    } finally {
      setBusy(null);
    }
  }

  async function handleReject() {
    if (!rejectTarget) return;
    if (rejectReason.trim().length < 5) {
      setRejectError("Please give the customer a short reason (at least 5 characters).");
      return;
    }
    setBusy("reject");
    setRejectError(null);
    try {
      await apiPatch(`/manager/bookings/${rejectTarget._id}/reject`, { reason: rejectReason.trim() });
      toast.success("Booking request rejected.", { description: "The customer has been notified with your reason." });
      refreshRelated();
      setRejectTarget(null);
      setDetailBooking(null);
      setRejectReason("");
    } catch (error) {
      setRejectError(error instanceof ApiError ? error.message : "Could not reject this booking.");
    } finally {
      setBusy(null);
    }
  }

  function openReject(booking: Booking) {
    setRejectReason("");
    setRejectError(null);
    setRejectTarget(booking);
  }

  return (
    <div>
      <PageHeader
        title="Booking Requests"
        description="Review event requests for your packages and accept or reject them based on availability."
      />

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <CardTitle className="text-base">Requests</CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search by customer name..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                className="h-9 w-full pl-9 sm:w-[230px]"
              />
            </div>
            <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
              <SelectTrigger className="h-9 w-full sm:w-[180px]" aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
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
              <ErrorState title="Couldn't load booking requests" onRetry={() => bookingsQuery.refetch()} />
            </div>
          ) : bookings.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ClipboardList}
                title={status === "pending" ? "No pending requests" : "No booking requests found"}
                description={
                  status === "pending"
                    ? "You're all caught up! New customer requests will appear here for your review."
                    : "Try another status filter or clear the search to see more requests."
                }
                className="border-0 bg-transparent"
                action={
                  status !== "all" ? (
                    <Button variant="outline" onClick={() => { setStatus("all"); setSearch(""); }}>
                      Show all statuses
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Customer</TableHead>
                      <TableHead>Package</TableHead>
                      <TableHead>Event</TableHead>
                      <TableHead>Guests</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="pl-4">Status</TableHead>
                      <TableHead className="pr-5 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.map((booking) => (
                      <TableRow key={booking._id}>
                        <TableCell className="pl-5">
                          <p className="font-medium">{booking.customerSnapshot?.name ?? "Customer"}</p>
                          <p className="text-xs text-muted-foreground">{booking.bookingCode}</p>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-[180px] truncate">{booking.packageSnapshot.name}</p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {formatDate(booking.eventDate)}
                          <p className="text-xs text-muted-foreground">{booking.eventType}</p>
                        </TableCell>
                        <TableCell>{booking.guestCount}</TableCell>
                        <TableCell className="text-right font-medium whitespace-nowrap">
                          {formatBDT(booking.totalAmount)}
                        </TableCell>
                        <TableCell className="pl-4">
                          <div className="flex flex-col gap-1">
                            <BookingStatusBadge status={booking.status} />
                            <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                          </div>
                        </TableCell>
                        <TableCell className="pr-5">
                          <div className="flex justify-end gap-1.5">
                            <Button variant="outline" size="sm" onClick={() => setDetailBooking(booking)}>
                              <Eye /> View
                            </Button>
                            {booking.status === "pending" ? (
                              <>
                                <Button size="sm" onClick={() => setAcceptTarget(booking)}>
                                  <Check /> Accept
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => openReject(booking)}
                                >
                                  <X /> Reject
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <ul className="divide-y divide-border lg:hidden">
                {bookings.map((booking) => (
                  <li key={booking._id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium">{booking.customerSnapshot?.name ?? "Customer"}</p>
                        <p className="text-xs text-muted-foreground">
                          {booking.bookingCode} · {booking.packageSnapshot.name}
                        </p>
                      </div>
                      <p className="font-semibold whitespace-nowrap">{formatBDT(booking.totalAmount)}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(booking.eventDate)} · {booking.eventType} · {booking.guestCount} guests
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <BookingStatusBadge status={booking.status} />
                      <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDetailBooking(booking)}>
                        <Eye /> View
                      </Button>
                      {booking.status === "pending" ? (
                        <>
                          <Button size="sm" onClick={() => setAcceptTarget(booking)}>
                            <Check /> Accept
                          </Button>
                          <Button variant="ghost" size="sm" className="text-destructive" onClick={() => openReject(booking)}>
                            <X /> Reject
                          </Button>
                        </>
                      ) : null}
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

      {/* Details dialog with optional quick actions */}
      <BookingDetailsDialog
        booking={detailBooking}
        open={Boolean(detailBooking)}
        onOpenChange={(open) => !open && setDetailBooking(null)}
        footer={
          detailBooking?.status === "pending" ? (
            <>
              <Button variant="outline" className="text-destructive" onClick={() => openReject(detailBooking)}>
                <X /> Reject Request
              </Button>
              <Button onClick={() => setAcceptTarget(detailBooking)}>
                <Check /> Accept Request
              </Button>
            </>
          ) : undefined
        }
      />

      {/* Accept confirmation */}
      <AlertDialog open={Boolean(acceptTarget)} onOpenChange={(open) => !open && setAcceptTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Accept this booking request?</AlertDialogTitle>
            <AlertDialogDescription>
              Accepting confirms <strong>{acceptTarget?.packageSnapshot.name}</strong> for{" "}
              {acceptTarget ? formatDate(acceptTarget.eventDate) : ""} with {acceptTarget?.guestCount} guests (
              {acceptTarget ? formatBDT(acceptTarget.totalAmount) : ""}). No payment is needed now — the customer
              pays only after you mark the event as Completed. Make sure you are available on that date.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy === "accept"}>Not yet</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy === "accept"}
              onClick={(event) => {
                event.preventDefault();
                handleAccept();
              }}
            >
              {busy === "accept" ? <Spinner /> : <Check />} Yes, accept booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reject dialog */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => { if (!open && busy !== "reject") setRejectTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Reject booking request</DialogTitle>
            <DialogDescription>
              Tell {rejectTarget?.customerSnapshot?.name ?? "the customer"} why you can&apos;t accept{" "}
              {rejectTarget?.bookingCode}. They will see this reason and can browse other packages.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="reject-reason">Reason for rejection</Label>
            <Textarea
              id="reject-reason"
              rows={3}
              placeholder="e.g. We are already fully booked on that date, or the venue is outside our service area..."
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
            />
          </div>

          {rejectError ? (
            <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">
              {rejectError}
            </p>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={busy === "reject"}>
              Cancel
            </Button>
            <Button
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={handleReject}
              disabled={busy === "reject"}
            >
              {busy === "reject" ? <Spinner /> : <X />} Reject Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Re-export for convenience in other manager pages (keeps status typing close to usage).
export type { BookingStatus };
export { BOOKING_STATUS_LABELS };
