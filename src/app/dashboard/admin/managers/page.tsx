import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminManagers } from "@/components/admin/admin-managers";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Manage Managers" };

export default function AdminManagersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-10 w-80" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      }
    >
      <AdminManagers />
    </Suspense>
  );
}
