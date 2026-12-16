import { Suspense } from "react";
import type { Metadata } from "next";
import { CustomerBookingDetails } from "@/components/bookings/customer-booking-details";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Booking Details" };

/** /dashboard/customer/bookings/[id] — awaits the dynamic id and renders the tracking page. */
export default async function CustomerBookingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
      }
    >
      <CustomerBookingDetails id={id} />
    </Suspense>
  );
}
