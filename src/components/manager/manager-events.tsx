"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CheckCheck,
  Eye,
  MapPin,
  PlayCircle,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Spinner } from "@/components/shared/spinner";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { BookingDetailsDialog } from "@/components/manager/booking-details-dialog";
import { apiGet, apiPatch, ApiError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Booking, BookingStatus } from "@/types";

type Scope = "upcoming" | "ongoing" | "completed" | "all";

/** Label + icon for the single "advance" action available from each status. */
const NEXT_ACTION: Partial<Record<BookingStatus, { next: "preparing" | "in_progress" | "completed"; label: string }>> = {
  confirmed: { next: "preparing", label: "Start Preparation" },
  preparing: { next: "in_progress", label: "Mark In Progress" },
  in_progress: { next: "completed", label: "Mark Completed" },
};

const SCOPE_TABS: { value: Scope; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All Events" },
];

/**
 * Manager "Confirmed Events": track confirmed bookings through the workflow
 * Confirmed → Preparation → In Progress → Completed.
 */
export function ManagerEvents() {
  const queryClient = useQueryClient();
  const [scope, setScope] = useState<Scope>("upcoming");
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const [advanceTarget, setAdvanceTarget] = useState<{ booking: Booking; next: "preparing" | "in_progress" | "completed" } | null>(null);
  const [busy, setBusy] = useState(false);

  const eventsQuery = useQuery({
    queryKey: ["manager-events", scope],
    queryFn: () => apiGet<Booking[]>(`/manager/events?scope=${scope}`).then((res) => res.data),
    placeholderData: (previous) => previous,
  });

  const events = eventsQuery.data ?? [];

  async function handleAdvance() {
    if (!advanceTarget) return;
    const { booking, next } = advanceTarget;
    setBusy(true);
    try {
      await apiPatch(`/manager/events/${booking._id}/status`, { status: next });
      const messages: Record<typeof next, string> = {
        preparing: "Event moved to Preparation. The customer has been notified.",
        in_progress: "Event marked as In Progress. The customer has been notified.",
        completed: "Event completed! The customer can now pay the full amount from their booking page.",
      };
      toast.success(messages[next]);
      queryClient.invalidateQueries({ queryKey: ["manager-events"] });
      queryClient.invalidateQueries({ queryKey: ["manager-stats"] });
      queryClient.invalidateQueries({ queryKey: ["manager-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      setAdvanceTarget(null);
      setDetailBooking(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update the event status.");
    } finally {
      setBusy(false);
    }
  }

  function requestAdvance(booking: Booking) {
    const action = NEXT_ACTION[booking.status];
    if (action) setAdvanceTarget({ booking, next: action.next });
  }

  return (
    <div>
      <PageHeader
        title="Confirmed Events"
        description="Update the progress of every confirmed event — from preparation to completion."
        action={
          <Button asChild variant="outline">
            <a href="/dashboard/manager/calendar">
              <CalendarDays /> Open Calendar
            </a>
          </Button>
        }
      />

      <Tabs value={scope} onValueChange={(value) => setScope(value as Scope)} className="mb-5">
        <TabsList className="flex h-auto flex-wrap">
          {SCOPE_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {eventsQuery.isPending ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : eventsQuery.isError ? (
        <ErrorState title="Couldn't load confirmed events" onRetry={() => eventsQuery.refetch()} />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="No events in this view"
          description={
            scope === "upcoming"
              ? "Accepted booking requests will appear here as upcoming events."
              : "Nothing to show for this filter right now."
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map((booking) => {
            const action = NEXT_ACTION[booking.status];
            const awaitingPayment = booking.status === "completed" && booking.paymentStatus === "unpaid";
            return (
              <Card key={booking._id} className="flex h-full flex-col gap-0 py-0">
                <CardHeader className="space-y-2 border-b border-border px-5 py-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <CardTitle className="truncate text-base">{booking.packageSnapshot.name}</CardTitle>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {booking.customerSnapshot?.name ?? "Customer"} · {booking.bookingCode}
                      </p>
                    </div>
                    <span className="font-heading text-lg font-semibold whitespace-nowrap text-espresso">
                      {formatBDT(booking.totalAmount)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <BookingStatusBadge status={booking.status} />
                    <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-3 p-5 text-sm">
                  <div className="space-y-2">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="size-4 shrink-0 text-saffron" />
                      <span className="font-medium">{formatDate(booking.eventDate, "EEE, dd MMM yyyy")}</span>
                      <span className="text-xs text-muted-foreground">· {booking.eventType}</span>
                    </p>
                    <p className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-saffron" />
                      <span>{booking.eventLocation}</span>
                    </p>
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Users className="size-4 shrink-0 text-saffron" />
                      <span>{booking.guestCount} guests</span>
                    </p>
                  </div>

                  {booking.status === "completed" ? (
                    <p className={`mt-auto rounded-xl p-3 text-xs leading-relaxed ${awaitingPayment ? "bg-accent text-espresso" : "bg-emerald-50 text-emerald-800"}`}>
                      {awaitingPayment
                        ? "Event completed — the customer has been notified and can now pay online. This booking stays “Awaiting Payment” until the payment is verified."
                        : "Event completed and paid. Nothing left to do — great job!"}
                    </p>
                  ) : null}

                  <div className="mt-auto flex flex-wrap gap-2 pt-2">
                    <Button variant="outline" size="sm" onClick={() => setDetailBooking(booking)}>
                      <Eye /> Details
                    </Button>
                    {action ? (
                      <Button size="sm" onClick={() => requestAdvance(booking)}>
                        {action.next === "completed" ? <CheckCheck /> : <PlayCircle />}
                        {action.label}
                      </Button>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Booking details dialog */}
      <BookingDetailsDialog
        booking={detailBooking}
        open={Boolean(detailBooking)}
        onOpenChange={(open) => !open && setDetailBooking(null)}
        footer={
          detailBooking && NEXT_ACTION[detailBooking.status] ? (
            <Button onClick={() => requestAdvance(detailBooking)}>
              {NEXT_ACTION[detailBooking.status]!.label} <ArrowRight />
            </Button>
          ) : undefined
        }
      />

      {/* Status advance confirmation */}
      <AlertDialog open={Boolean(advanceTarget)} onOpenChange={(open) => { if (!open && !busy) setAdvanceTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {advanceTarget?.next === "completed"
                ? "Mark this event as Completed?"
                : advanceTarget?.next === "in_progress"
                  ? "Mark this event as In Progress?"
                  : "Start preparing for this event?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {advanceTarget?.next === "completed" ? (
                <>
                  Only mark the event as Completed after the catering service has been successfully delivered.
                  This unlocks the customer&apos;s payment option for{" "}
                  <strong>{advanceTarget ? formatBDT(advanceTarget.booking.totalAmount) : ""}</strong>. You
                  cannot undo this step, and you cannot mark the booking as paid yourself — payment status
                  updates only after a verified online payment.
                </>
              ) : advanceTarget?.next === "in_progress" ? (
                <>
                  Confirm that the catering service for <strong>{advanceTarget?.booking.packageSnapshot.name}</strong>{" "}
                  is currently being provided at the venue. The customer will see the update on their booking page.
                </>
              ) : (
                <>
                  Let <strong>{advanceTarget?.booking.customerSnapshot?.name}</strong> know you have started
                  preparing for their event on{" "}
                  {advanceTarget ? formatDate(advanceTarget.booking.eventDate) : ""}. They will be notified
                  automatically.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              onClick={(event) => {
                event.preventDefault();
                handleAdvance();
              }}
            >
              {busy ? <Spinner /> : <CheckCheck />} Yes, continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
