import type { Metadata } from "next";
import { ManagerPayments } from "@/components/manager/manager-payments";

export const metadata: Metadata = { title: "Payments & Revenue" };

export default function ManagerPaymentsPage() {
  return <ManagerPayments />;
}
