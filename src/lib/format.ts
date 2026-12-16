import { format } from "date-fns";

/** ৳50,000 (BDT with taka sign, no decimals unless needed). */
export function formatBDT(amount: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
  return `৳${formatted}`;
}

/** BDT 50,000 — safe for PDFs / emails where the ৳ glyph may be unavailable. */
export function formatBDTPlain(amount: number): string {
  return `BDT ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount)}`;
}

export function formatDate(value: string | Date | null | undefined, pattern = "dd MMM yyyy"): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return format(date, pattern);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  return formatDate(value, "dd MMM yyyy, hh:mm a");
}

export function getInitials(name?: string | null): string {
  if (!name) return "CP";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** "Awaiting Payment" = completed booking that has not been paid yet. */
export function isAwaitingPayment(status: string, paymentStatus: string): boolean {
  return status === "completed" && paymentStatus === "unpaid";
}
