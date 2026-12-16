"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { addDays, format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CalendarDays, MapPin, Users, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/shared/spinner";
import { apiPost, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { EVENT_TYPES } from "@/lib/constants";
import type { Booking, CateringPackage } from "@/types";

interface BookingRequestModalProps {
  pkg: CateringPackage;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Booking request form: event details + live, read-only total (computed on the server). */
export function BookingRequestModal({ pkg, open, onOpenChange }: BookingRequestModalProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const minDate = format(addDays(new Date(), 1), "yyyy-MM-dd");

  // The schema depends on the package's minimum guest count.
  const schema = useMemo(
    () =>
      z.object({
        eventType: z.enum(EVENT_TYPES),
        eventDate: z
          .string()
          .min(1, "Choose your event date")
          .refine((value) => value >= minDate, "Event date must be tomorrow or later"),
        eventLocation: z
          .string()
          .trim()
          .min(5, "Enter the venue or full address")
          .max(200, "Location must be at most 200 characters"),
        guestCount: z
          .string()
          .trim()
          .min(1, "Enter the number of guests")
          .refine(
            (value) =>
              /^\d+$/.test(value) &&
              Number(value) >= pkg.minGuests &&
              Number(value) <= 5000,
            `Guests must be between ${pkg.minGuests} and 5,000`
          ),
        specialInstructions: z
          .string()
          .trim()
          .max(1000, "Special instructions must be at most 1000 characters")
          .optional(),
      }),
    [minDate, pkg.minGuests]
  );

  type FormValues = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      eventType: "Wedding",
      eventDate: "",
      eventLocation: "",
      guestCount: String(pkg.minGuests),
      specialInstructions: "",
    },
  });

  const guestValue = Number(watch("guestCount"));
  const estimatedTotal =
    Number.isFinite(guestValue) && guestValue > 0 ? pkg.pricePerPerson * guestValue : 0;

  async function onSubmit(values: FormValues) {
    setFormError(null);
    try {
      const response = await apiPost<Booking>("/bookings", {
        packageId: pkg._id,
        eventType: values.eventType,
        eventDate: values.eventDate,
        eventLocation: values.eventLocation.trim(),
        guestCount: Number(values.guestCount),
        specialInstructions: values.specialInstructions?.trim() || undefined,
      });

      const booking = response.data;
      toast.success("Booking request sent!", {
        description: `Booking ${booking.bookingCode} is now pending review by the catering manager.`,
      });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["my-summary"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      reset();
      onOpenChange(false);
      router.push(`/dashboard/customer/bookings/${booking._id}`);
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Could not submit your booking request. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Request a Booking</DialogTitle>
          <DialogDescription>
            {pkg.name} · {formatBDT(pkg.pricePerPerson)} per person · minimum {pkg.minGuests} guests
          </DialogDescription>
        </DialogHeader>

        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{formError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-1 space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="eventType">Event type</Label>
              <Select
                defaultValue="Wedding"
                onValueChange={(value) => setValue("eventType", value as FormValues["eventType"], { shouldValidate: true })}
              >
                <SelectTrigger id="eventType" className="w-full">
                  <SelectValue placeholder="Select event type" />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="eventDate" className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5 text-muted-foreground" /> Event date
              </Label>
              <Input id="eventDate" type="date" min={minDate} aria-invalid={Boolean(errors.eventDate)} {...register("eventDate")} />
              {errors.eventDate ? <p className="text-xs text-destructive">{errors.eventDate.message}</p> : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="eventLocation" className="flex items-center gap-1.5">
              <MapPin className="size-3.5 text-muted-foreground" /> Event location
            </Label>
            <Input
              id="eventLocation"
              placeholder="e.g. Community Center, Dhanmondi, Dhaka"
              aria-invalid={Boolean(errors.eventLocation)}
              {...register("eventLocation")}
            />
            {errors.eventLocation ? <p className="text-xs text-destructive">{errors.eventLocation.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="guestCount" className="flex items-center gap-1.5">
              <Users className="size-3.5 text-muted-foreground" /> Number of guests
            </Label>
            <Input
              id="guestCount"
              type="number"
              inputMode="numeric"
              min={pkg.minGuests}
              max={5000}
              aria-invalid={Boolean(errors.guestCount)}
              {...register("guestCount")}
            />
            {errors.guestCount ? (
              <p className="text-xs text-destructive">{errors.guestCount.message}</p>
            ) : (
              <p className="text-xs text-muted-foreground">Minimum {pkg.minGuests} guests for this package.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="specialInstructions">
              Special instructions <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="specialInstructions"
              rows={2}
              placeholder="Allergies, dietary needs, serving time, anything else the caterer should know..."
              {...register("specialInstructions")}
            />
            {errors.specialInstructions ? (
              <p className="text-xs text-destructive">{errors.specialInstructions.message}</p>
            ) : null}
          </div>

          {/* Live total — display only. The backend recalculates the real amount. */}
          <div className="rounded-xl border border-saffron/30 bg-accent/70 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {formatBDT(pkg.pricePerPerson)} × {Number.isFinite(guestValue) && guestValue > 0 ? guestValue : 0} guests
              </span>
              <span className="font-heading text-xl font-semibold text-espresso">{formatBDT(estimatedTotal)}</span>
            </div>
            <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
              <Wallet className="mt-0.5 size-3.5 shrink-0 text-saffron" />
              No advance payment. The final amount is confirmed by the catering manager and you pay the full
              amount only after the event is completed.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner /> Sending request…
                </>
              ) : (
                "Send Booking Request"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
