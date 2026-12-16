import { Suspense } from "react";
import type { Metadata } from "next";
import { CustomerBookings } from "@/components/bookings/customer-bookings";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "My Bookings" };

export default function CustomerBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-10 w-72" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      }
    >
      <CustomerBookings />
    </Suspense>
  );
}
