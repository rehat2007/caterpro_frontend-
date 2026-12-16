import type { Metadata } from "next";
import { CustomerOverview } from "@/components/dashboard/customer-overview";

export const metadata: Metadata = { title: "Customer Dashboard" };

/** /dashboard/customer — protected by the customer layout guard. */
export default function CustomerDashboardPage() {
  return <CustomerOverview />;
}
