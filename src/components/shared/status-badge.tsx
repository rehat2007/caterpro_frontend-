import { cn } from "@/lib/utils";
import { BOOKING_STATUS_CLASSES, BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { BookingStatus, PaymentStatus, TransactionStatus } from "@/types";
import { TRANSACTION_STATUS_LABELS } from "@/lib/constants";

/** Colored pill for a booking status (Pending, Confirmed, In Progress, ...). */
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
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        BOOKING_STATUS_CLASSES[status] ?? "border-border bg-muted text-muted-foreground",
        className
      )}
    >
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
      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
      : awaiting
        ? "border-saffron/50 bg-accent text-amber-800"
        : "border-stone-300 bg-stone-100 text-stone-600";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        classes,
        className
      )}
    >
      {label}
    </span>
  );
}

const TX_CLASSES: Record<TransactionStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  paid: "border-emerald-300 bg-emerald-50 text-emerald-800",
  failed: "border-red-300 bg-red-50 text-red-700",
  refunded: "border-violet-300 bg-violet-50 text-violet-700",
};

/** Colored pill for a transaction status (Pending, Paid, Failed, Refunded). */
export function TransactionStatusBadge({
  status,
  className,
}: {
  status: TransactionStatus;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TX_CLASSES[status],
        className
      )}
    >
      {TRANSACTION_STATUS_LABELS[status] ?? status}
    </span>
  );
}
