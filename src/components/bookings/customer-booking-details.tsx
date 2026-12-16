"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  CreditCard,
  Download,
  FileText,
  Flag,
  MapPin,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Spinner } from "@/components/shared/spinner";
import { StarRating } from "@/components/shared/star-rating";
import { apiDownload, apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Booking, BookingStatus, Review } from "@/types";

const FLOW: { key: BookingStatus; label: string }[] = [
  { key: "pending", label: "Requested" },
  { key: "confirmed", label: "Confirmed" },
  { key: "preparing", label: "Preparing" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

/** Customer booking details: tracking, cancel, pay, quotation PDF, review, issue report. */
export function CustomerBookingDetails({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();

  const [cancelOpen, setCancelOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [issueOpen, setIssueOpen] = useState(false);
  const [busy, setBusy] = useState<"cancel" | "pay" | "download" | "review" | "issue" | null>(null);
  const [payError, setPayError] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [issueReason, setIssueReason] = useState("");
  const [issueError, setIssueError] = useState<string | null>(null);

  const bookingQuery = useQuery({
    queryKey: ["booking", id],
    queryFn: () => apiGet<Booking>(`/bookings/${id}`).then((res) => res.data),
    retry: false,
  });

  const booking = bookingQuery.data;

  const reviewQuery = useQuery({
    queryKey: ["review", id],
    queryFn: () => apiGet<Review | null>(`/reviews/booking/${id}`).then((res) => res.data),
    enabled: Boolean(booking && booking.status === "completed" && booking.paymentStatus === "paid"),
    retry: false,
  });
  const review = reviewQuery.data ?? null;

  // Show a toast when Stripe redirects back with ?payment=success|failed|cancelled
  const paymentResult = searchParams.get("payment");
  const handledPaymentResult = useRef(false);
  useEffect(() => {
    if (!paymentResult || handledPaymentResult.current) return;
    handledPaymentResult.current = true;

    if (paymentResult === "success") {
      toast.success("Payment successful!", { description: "Your booking is now marked as Paid. Thank you!" });
    } else if (paymentResult === "cancelled") {
      toast.info("Payment cancelled. You can pay whenever you are ready.");
    } else {
      toast.error("Payment was not completed. Please try again.");
    }

    queryClient.invalidateQueries({ queryKey: ["booking", id] });
    queryClient.invalidateQueries({ queryKey: ["my-summary"] });
    queryClient.invalidateQueries({ queryKey: ["my-payments"] });
    queryClient.invalidateQueries({ queryKey: ["bookings"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });

    // Clean the URL so refreshing doesn't repeat the toast.
    const url = new URL(window.location.href);
    url.searchParams.delete("payment");
    window.history.replaceState({}, "", url.toString());
  }, [paymentResult, id, queryClient]);

  // ---------------- Loading / error states ----------------
  if (bookingQuery.isPending) return <BookingDetailsSkeleton />;

  if (bookingQuery.isError || !booking) {
    const status = bookingQuery.error instanceof ApiError ? bookingQuery.error.status : 0;
    return (
      <div className="mx-auto max-w-lg py-10 text-center">
        <EmptyState
          icon={AlertTriangle}
          title={status === 404 ? "Booking not found" : "Couldn't open this booking"}
          description="This booking doesn't exist or you don't have permission to view it."
          action={
            <Button asChild>
              <Link href="/dashboard/customer/bookings">
                <ArrowLeft /> Back to My Bookings
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  // ---------------- Derived state ----------------
  const currentIndex = FLOW.findIndex((step) => step.key === booking.status);
  const isCancelledOrRejected = booking.status === "cancelled" || booking.status === "rejected";
  const canCancel = booking.status === "pending";
  const canPay = booking.status === "completed" && booking.paymentStatus === "unpaid";
  const canDownload = ["confirmed", "preparing", "in_progress", "completed"].includes(booking.status);
  const canReview = booking.status === "completed" && booking.paymentStatus === "paid" && !review;
  const issueOpenAlready = booking.issue?.status === "open";

  // ---------------- Actions ----------------
  async function handleCancel() {
    setBusy("cancel");
    try {
      await apiPatch(`/bookings/${id}/cancel`);
      toast.success("Booking request cancelled.");
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["my-summary"] });
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not cancel this booking.");
    } finally {
      setBusy(null);
      setCancelOpen(false);
    }
  }

  async function handlePay() {
    setBusy("pay");
    setPayError(null);
    try {
      const response = await apiPost<{ url: string; transactionId: string }>("/payments/initiate", {
        bookingId: id,
      });
      // Redirect the browser to Stripe's hosted checkout page.
      window.location.assign(response.data.url);
    } catch (error) {
      setPayError(error instanceof ApiError ? error.message : "Could not start the payment. Please try again.");
      setBusy(null);
    }
  }

  async function handleDownload() {
    setBusy("download");
    try {
      await apiDownload(`/bookings/${id}/quotation.pdf`, `CaterPro-Quotation-${booking!.bookingCode}.pdf`);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not download the quotation PDF.");
    } finally {
      setBusy(null);
    }
  }

  async function handleReview() {
    if (reviewComment.trim().length < 5) {
      setReviewError("Please write at least 5 characters about your experience.");
      return;
    }
    setBusy("review");
    setReviewError(null);
    try {
      await apiPost("/reviews", { bookingId: id, rating: reviewRating, comment: reviewComment.trim() });
      toast.success("Thank you for your review!");
      setReviewOpen(false);
      setReviewComment("");
      queryClient.invalidateQueries({ queryKey: ["review", id] });
      queryClient.invalidateQueries({ queryKey: ["testimonials"] });
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
    } catch (error) {
      setReviewError(error instanceof ApiError ? error.message : "Could not submit your review.");
    } finally {
      setBusy(null);
    }
  }

  async function handleReportIssue() {
    if (issueReason.trim().length < 10) {
      setIssueError("Please describe the issue in at least 10 characters.");
      return;
    }
    setBusy("issue");
    setIssueError(null);
    try {
      await apiPost(`/bookings/${id}/issues`, { reason: issueReason.trim() });
      toast.success("Issue reported. Our team will review it shortly.");
      setIssueOpen(false);
      setIssueReason("");
      queryClient.invalidateQueries({ queryKey: ["booking", id] });
    } catch (error) {
      setIssueError(error instanceof ApiError ? error.message : "Could not report the issue.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-2 text-muted-foreground">
            <Link href="/dashboard/customer/bookings">
              <ArrowLeft /> Back to My Bookings
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">Booking Details</h1>
            <Badge variant="outline" className="font-mono text-xs">
              {booking.bookingCode}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Requested on {formatDateTime(booking.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <BookingStatusBadge status={booking.status} className="px-3 py-1 text-sm" />
          <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} className="px-3 py-1 text-sm" />
        </div>
      </div>

      {/* Status tracker */}
      <Card className="gap-0 py-0">
        <CardContent className="p-5">
          {isCancelledOrRejected ? (
            <div
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-sm",
                booking.status === "rejected"
                  ? "border-red-200 bg-red-50 text-red-800"
                  : "border-stone-200 bg-stone-100 text-stone-700"
              )}
            >
              {booking.status === "rejected" ? (
                <XCircle className="mt-0.5 size-5 shrink-0" />
              ) : (
                <AlertTriangle className="mt-0.5 size-5 shrink-0" />
              )}
              <div>
                <p className="font-semibold">
                  {booking.status === "rejected" ? "This booking request was declined" : "This booking request was cancelled"}
                </p>
                {booking.status === "rejected" && booking.rejectionReason ? (
                  <p className="mt-0.5">Reason from the manager: {booking.rejectionReason}</p>
                ) : null}
                {booking.status === "cancelled" ? (
                  <p className="mt-0.5">
                    No payment was made. You can explore other packages and send a new request anytime.
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <ol className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {FLOW.map((step, index) => {
                const done = index < currentIndex;
                const current = index === currentIndex;
                return (
                  <li key={step.key} className="flex flex-1 items-center gap-2">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        done
                          ? "border-sage bg-sage text-cream"
                          : current
                            ? "border-saffron bg-saffron text-espresso"
                            : "border-border bg-card text-muted-foreground"
                      )}
                    >
                      {done ? <Check className="size-4" /> : index + 1}
                    </span>
                    <span className={cn("text-sm font-medium whitespace-nowrap", current ? "text-foreground" : "text-muted-foreground")}>
                      {step.label}
                    </span>
                    {index < FLOW.length - 1 ? (
                      <span className={cn("mx-1 hidden h-px flex-1 sm:block", done ? "bg-sage" : "bg-border")} />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}

          {booking.status === "pending" ? (
            <p className="mt-4 rounded-lg bg-muted/70 px-3 py-2 text-xs text-muted-foreground">
              Waiting for the catering manager to review your request. You can cancel free of charge while it is pending.
            </p>
          ) : null}
          {canPay ? (
            <p className="mt-4 rounded-lg bg-accent px-3 py-2 text-sm text-espresso">
              Your event is complete! Pay the full amount of <strong>{formatBDT(booking.totalAmount)}</strong> to finish your booking.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {canPay ? (
          <Button onClick={() => { setPayError(null); setPayOpen(true); }}>
            <CreditCard /> Pay Now {formatBDT(booking.totalAmount)}
          </Button>
        ) : null}
        {canDownload ? (
          <Button variant="outline" onClick={handleDownload} disabled={busy === "download"}>
            {busy === "download" ? <Spinner /> : <Download />} Download Quotation (PDF)
          </Button>
        ) : null}
        {canReview ? (
          <Button variant="outline" onClick={() => setReviewOpen(true)}>
            <Star /> Write a Review
          </Button>
        ) : null}
        {canCancel ? (
          <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setCancelOpen(true)}>
            <XCircle /> Cancel Request
          </Button>
        ) : null}
        {!issueOpenAlready && !isCancelledOrRejected ? (
          <Button variant="ghost" className="text-muted-foreground" onClick={() => setIssueOpen(true)}>
            <Flag /> Report an Issue
          </Button>
        ) : null}
      </div>

      {/* Issue banner */}
      {booking.issue?.isFlagged && booking.issue.status !== "none" ? (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <Flag className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">
              {booking.issue.status === "open"
                ? "Issue reported — our team is reviewing it"
                : booking.issue.status === "resolved"
                  ? "Issue resolved"
                  : "Issue reviewed and dismissed"}
            </p>
            <p className="mt-0.5 text-amber-800">“{booking.issue.reason}”</p>
            {booking.issue.resolutionNote ? (
              <p className="mt-1 text-amber-800">Admin note: {booking.issue.resolutionNote}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Package snapshot */}
        <Card className="gap-0 py-0 lg:col-span-2">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Catering Package</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-5">
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-52">
                <Image
                  src={booking.packageSnapshot.image || "/placeholder.png"}
                  alt={booking.packageSnapshot.name}
                  fill
                  sizes="220px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {booking.packageSnapshot.categoryName ? (
                    <Badge className="border-0 bg-accent text-espresso hover:bg-accent">
                      {booking.packageSnapshot.categoryName}
                    </Badge>
                  ) : null}
                  <Badge variant="outline" className="text-xs">Fixed-price package</Badge>
                </div>
                <h2 className="mt-2 font-heading text-xl font-semibold">{booking.packageSnapshot.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Prepared by {booking.managerSnapshot?.businessName || "CaterPro partner"}
                </p>
                <p className="mt-3 text-sm">
                  <span className="font-heading text-2xl font-semibold text-espresso">
                    {formatBDT(booking.packageSnapshot.pricePerPerson)}
                  </span>{" "}
                  <span className="text-muted-foreground">per person · minimum {booking.packageSnapshot.minGuests} guests</span>
                </p>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-sm font-semibold tracking-wide text-espresso uppercase">Included Menu Items</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {booking.packageSnapshot.menuItems.map((item, index) => (
                  <li key={`${item.name}-${index}`} className="rounded-xl border border-border bg-background/60 p-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-medium">{item.name}</span>
                      <Badge variant="outline" className="px-1.5 py-0 text-[10px] text-muted-foreground">
                        {item.foodCategory}
                      </Badge>
                    </div>
                    {item.description ? (
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            {booking.packageSnapshot.additionalInfo ? (
              <div className="rounded-xl bg-muted/70 p-4 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">Additional information: </span>
                {booking.packageSnapshot.additionalInfo}
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Event + price summary */}
        <div className="space-y-6">
          <Card className="gap-0 py-0">
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="text-base">Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-5 text-sm">
              <div className="flex items-start gap-2.5">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-saffron" />
                <div>
                  <p className="text-xs text-muted-foreground">Event date & type</p>
                  <p className="font-medium">{formatDate(booking.eventDate, "EEEE, dd MMM yyyy")}</p>
                  <p className="text-xs text-muted-foreground">{booking.eventType}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="mt-0.5 size-4 shrink-0 text-saffron" />
                <div>
                  <p className="text-xs text-muted-foreground">Guests</p>
                  <p className="font-medium">{booking.guestCount} guests</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron" />
                <div>
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="font-medium">{booking.eventLocation}</p>
                </div>
              </div>
              {booking.specialInstructions ? (
                <div className="rounded-lg bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">Special instructions: </span>
                  {booking.specialInstructions}
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card className="gap-0 py-0">
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="text-base">Price Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 p-5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {formatBDT(booking.packageSnapshot.pricePerPerson)} × {booking.guestCount} guests
                </span>
                <span className="font-medium">{formatBDT(booking.packageSnapshot.pricePerPerson * booking.guestCount)}</span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">Total Booking Amount</span>
                <span className="font-heading text-xl font-semibold text-espresso">{formatBDT(booking.totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-muted-foreground">Payment status</span>
                <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
              </div>
              {booking.paidAt ? (
                <p className="text-xs text-muted-foreground">Paid on {formatDateTime(booking.paidAt)}</p>
              ) : null}
              <p className="rounded-lg bg-muted/70 p-2.5 text-xs leading-relaxed text-muted-foreground">
                <FileText className="mr-1 inline size-3.5 text-saffron" />
                Total is calculated on the server from the package&apos;s fixed price per person × guest count.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Review */}
      {review ? (
        <Card className="gap-0 py-0">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Your Review</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <StarRating value={review.rating} size="md" />
            <p className="mt-2 text-sm leading-relaxed text-foreground/90">“{review.comment}”</p>
            <p className="mt-2 text-xs text-muted-foreground">Submitted on {formatDate(review.createdAt)}</p>
          </CardContent>
        </Card>
      ) : null}

      {/* Status history */}
      {booking.statusHistory && booking.statusHistory.length > 0 ? (
        <Card className="gap-0 py-0">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Booking Timeline</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <ol className="space-y-3">
              {booking.statusHistory.map((entry, index) => (
                <li key={`${entry.status}-${index}`} className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-saffron" />
                    {BOOKING_STATUS_LABELS[entry.status] ?? entry.status}
                    {entry.by ? <span className="text-xs text-muted-foreground">by {entry.by}</span> : null}
                  </span>
                  <span className="text-xs whitespace-nowrap text-muted-foreground">{formatDateTime(entry.at)}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      ) : null}

      {/* ---------------- Dialogs ---------------- */}

      {/* Cancel confirmation */}
      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking request?</AlertDialogTitle>
            <AlertDialogDescription>
              Your request for “{booking.packageSnapshot.name}” will be cancelled and the catering manager
              will be notified. This cannot be undone — but you can send a new request anytime.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy === "cancel"}>Keep Request</AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                handleCancel();
              }}
              disabled={busy === "cancel"}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {busy === "cancel" ? <Spinner /> : null} Yes, cancel request
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Pay dialog */}
      <Dialog open={payOpen} onOpenChange={(open) => { if (busy !== "pay") setPayOpen(open); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Complete your payment</DialogTitle>
            <DialogDescription>Secure checkout powered by Stripe (test mode)</DialogDescription>
          </DialogHeader>

          <div className="space-y-2 rounded-xl bg-muted/70 p-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Package</span>
              <span className="text-right font-medium">{booking.packageSnapshot.name}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Booking code</span>
              <span className="font-mono text-xs">{booking.bookingCode}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium">Amount due (full payment)</span>
              <span className="font-heading text-xl font-semibold text-espresso">{formatBDT(booking.totalAmount)}</span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            You&apos;ll be redirected to Stripe&apos;s secure checkout page. Stripe does not support BDT, so the
            equivalent amount in USD is charged. Since this project runs in Stripe test mode, use test card{" "}
            <span className="font-mono text-foreground">4242 4242 4242 4242</span> with any future expiry date and
            any CVC. You&apos;ll return here automatically after payment.
          </p>

          {payError ? (
            <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">
              {payError}
            </p>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPayOpen(false)} disabled={busy === "pay"}>
              Cancel
            </Button>
            <Button onClick={handlePay} disabled={busy === "pay"}>
              {busy === "pay" ? (
                <>
                  <Spinner /> Redirecting to Stripe…
                </>
              ) : (
                <>
                  <CreditCard /> Pay {formatBDT(booking.totalAmount)}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review dialog */}
      <Dialog open={reviewOpen} onOpenChange={(open) => { if (busy !== "review") setReviewOpen(open); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Write a Review</DialogTitle>
            <DialogDescription>
              How was your experience with {booking.managerSnapshot?.businessName || "the catering partner"} and
              the “{booking.packageSnapshot.name}” package?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">Your rating</Label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    className="rounded-md p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        "size-7",
                        star <= reviewRating ? "fill-saffron text-saffron" : "text-stone-300"
                      )}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm text-muted-foreground">{reviewRating} / 5</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-comment">Your review</Label>
              <Textarea
                id="review-comment"
                rows={4}
                placeholder="Tell other customers about the food, service and overall experience..."
                value={reviewComment}
                onChange={(event) => setReviewComment(event.target.value)}
              />
            </div>

            {reviewError ? (
              <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">
                {reviewError}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)} disabled={busy === "review"}>
              Cancel
            </Button>
            <Button onClick={handleReview} disabled={busy === "review"}>
              {busy === "review" ? <Spinner /> : <Star />} Submit Review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report issue dialog */}
      <Dialog open={issueOpen} onOpenChange={(open) => { if (busy !== "issue") setIssueOpen(open); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Report an Issue</DialogTitle>
            <DialogDescription>
              Describe the problem with this booking. Our admin team will review it and follow up.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor="issue-reason">What went wrong?</Label>
            <Textarea
              id="issue-reason"
              rows={4}
              placeholder="e.g. The caterer did not arrive at the agreed time, or the menu differed from the package..."
              value={issueReason}
              onChange={(event) => setIssueReason(event.target.value)}
            />
          </div>

          {issueError ? (
            <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">
              {issueError}
            </p>
          ) : null}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIssueOpen(false)} disabled={busy === "issue"}>
              Cancel
            </Button>
            <Button onClick={handleReportIssue} disabled={busy === "issue"}>
              {busy === "issue" ? <Spinner /> : <Flag />} Submit Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function BookingDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-10 w-72" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 w-full rounded-2xl lg:col-span-2" />
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
