"use client";

import Image from "next/image";
import { CalendarDays, Info, MapPin, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import type { Booking } from "@/types";

interface BookingDetailsDialogProps {
  booking: Booking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Optional action buttons rendered in the footer (e.g. Accept / Reject). */
  footer?: React.ReactNode;
}

/**
 * Read-only booking details used by managers (requests, events, payments).
 * The package price and menu come from the booking snapshot and cannot be edited.
 */
export function BookingDetailsDialog({ booking, open, onOpenChange, footer }: BookingDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        {booking ? (
          <>
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="font-heading text-xl">{booking.packageSnapshot.name}</DialogTitle>
                <Badge variant="outline" className="font-mono text-xs">
                  {booking.bookingCode}
                </Badge>
              </div>
              <DialogDescription>
                Requested on {formatDateTime(booking.createdAt)} by {booking.customerSnapshot?.name}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-2">
              <BookingStatusBadge status={booking.status} />
              <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
              <Badge variant="outline" className="text-xs">Fixed-price package</Badge>
            </div>

            {/* Customer + event */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background/60 p-4 text-sm">
                <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Customer</p>
                <p className="font-medium">{booking.customerSnapshot?.name || "—"}</p>
                {booking.customerSnapshot?.email ? (
                  <p className="mt-0.5 text-xs break-all text-muted-foreground">{booking.customerSnapshot.email}</p>
                ) : null}
                {booking.customerSnapshot?.phone ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">{booking.customerSnapshot.phone}</p>
                ) : null}
              </div>

              <div className="rounded-xl border border-border bg-background/60 p-4 text-sm">
                <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">Event</p>
                <p className="flex items-center gap-2 font-medium">
                  <CalendarDays className="size-3.5 text-saffron" />
                  {formatDate(booking.eventDate, "EEE, dd MMM yyyy")} · {booking.eventType}
                </p>
                <p className="mt-1 flex items-start gap-2 text-xs text-muted-foreground">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-saffron" /> {booking.eventLocation}
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Users className="size-3.5 text-saffron" /> {booking.guestCount} guests
                </p>
              </div>
            </div>

            {booking.specialInstructions ? (
              <div className="rounded-xl bg-muted/70 p-3 text-sm">
                <span className="font-medium">Special instructions: </span>
                <span className="text-muted-foreground">{booking.specialInstructions}</span>
              </div>
            ) : null}

            {booking.rejectionReason ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <span className="font-medium">Rejection reason: </span>
                {booking.rejectionReason}
              </div>
            ) : null}

            {/* Price breakdown (read-only) */}
            <div className="rounded-xl border border-saffron/30 bg-accent/60 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">
                  {formatBDT(booking.packageSnapshot.pricePerPerson)} × {booking.guestCount} guests
                </span>
                <span className="font-heading text-xl font-semibold text-espresso">{formatBDT(booking.totalAmount)}</span>
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
                <Wallet className="mt-0.5 size-3.5 shrink-0 text-saffron" />
                The package price is fixed and cannot be changed for an individual booking. Payment is collected
                from the customer only after the event is marked Completed.
              </p>
            </div>

            {/* Package + menu snapshot */}
            <div>
              <div className="flex items-center gap-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {booking.packageSnapshot.image ? (
                    <Image src={booking.packageSnapshot.image} alt={booking.packageSnapshot.name} fill sizes="64px" className="object-cover" />
                  ) : null}
                </div>
                <div>
                  <p className="font-medium">{booking.packageSnapshot.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.packageSnapshot.categoryName || "Catering package"} · minimum {booking.packageSnapshot.minGuests} guests
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Included menu items ({booking.packageSnapshot.menuItems.length})
              </p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {booking.packageSnapshot.menuItems.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="rounded-lg border border-border bg-background/60 px-3 py-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-medium">{item.name}</span>
                      <Badge variant="outline" className="px-1.5 py-0 text-[10px] text-muted-foreground">
                        {item.foodCategory}
                      </Badge>
                    </div>
                    {item.description ? (
                      <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            {/* Status history */}
            {booking.statusHistory && booking.statusHistory.length > 0 ? (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Timeline</p>
                  <ol className="mt-2 space-y-1.5 text-sm">
                    {booking.statusHistory.map((entry, index) => (
                      <li key={`${entry.status}-${index}`} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2">
                          <span className="size-1.5 rounded-full bg-saffron" />
                          {BOOKING_STATUS_LABELS[entry.status] ?? entry.status}
                          {entry.by ? <span className="text-xs text-muted-foreground">by {entry.by}</span> : null}
                        </span>
                        <span className="text-xs text-muted-foreground">{formatDateTime(entry.at)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </>
            ) : null}

            {booking.issue?.isFlagged && booking.issue.status !== "none" ? (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                <p className="flex items-center gap-1.5 font-semibold">
                  <Info className="size-4" /> Reported issue — {booking.issue.status}
                </p>
                <p className="mt-1 text-xs">“{booking.issue.reason}”</p>
                {booking.issue.resolutionNote ? (
                  <p className="mt-1 text-xs">Admin note: {booking.issue.resolutionNote}</p>
                ) : null}
              </div>
            ) : null}

            {footer ? <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">{footer}</div> : null}
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
