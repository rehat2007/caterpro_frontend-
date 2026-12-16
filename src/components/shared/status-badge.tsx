import { cn } from "@/lib/utils";
import { BOOKING_STATUS_CLASSES, BOOKING_STATUS_LABELS, TRANSACTION_STATUS_LABELS } from "@/lib/constants";
import type { BookingStatus, PaymentStatus, TransactionStatus } from "@/types";

/** Shared chip base: compact rectangle + leading status dot (not a pill). */
const BADGE_BASE =
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap";

function StatusDot() {
  return <span className="size-1.5 shrink-0 rounded-full bg-current opacity-70" aria-hidden="true" />;
}

/** Colored chip for a booking status (Pending, Confirmed, In Progress, ...). */
export function BookingStatusBadge({
  status,
  className,
}: {
  status: BookingStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        BADGE_BASE,
        BOOKING_STATUS_CLASSES[status] ?? "border-border bg-muted text-muted-foreground",
        className
      )}
    >
      <StatusDot />
      {BOOKING_STATUS_LABELS[status] ?? status}
    </span>
  );
}

/**
 * Payment badge. When a booking is completed but unpaid it reads
 * "Awaiting Payment" (one of the assignment's explicit UI requirements).
 */
export function PaymentStatusBadge({
  status,
  bookingStatus,
  className,
}: {
  status: PaymentStatus;
  bookingStatus?: BookingStatus;
  className?: string;
}) {
  const awaiting = bookingStatus === "completed" && status === "unpaid";
  const label = status === "paid" ? "Paid" : awaiting ? "Awaiting Payment" : "Unpaid";
  const classes =
    status === "paid"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : awaiting
        ? "border-amber-300 bg-amber-50 text-amber-800"
        : "border-stone-300 bg-stone-50 text-stone-600";

  return (
    <span className={cn(BADGE_BASE, classes, className)}>
      <StatusDot />
      {label}
    </span>
  );
}

const TX_CLASSES: Record<TransactionStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-800",
  failed: "border-red-200 bg-red-50 text-red-700",
  refunded: "border-violet-200 bg-violet-50 text-violet-700",
};

/** Colored chip for a transaction status (Pending, Paid, Failed, Refunded). */
export function TransactionStatusBadge({
  status,
  className,
}: {
  status: TransactionStatus;
  className?: string;
}) {
  return (
    <span className={cn(BADGE_BASE, TX_CLASSES[status], className)}>
      <StatusDot />
      {TRANSACTION_STATUS_LABELS[status] ?? status}
    </span>
  );
}
