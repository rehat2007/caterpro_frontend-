import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminBookings } from "@/components/admin/admin-bookings";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Manage Bookings" };

export default function AdminBookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      }
    >
      <AdminBookings />
    </Suspense>
  );
}
