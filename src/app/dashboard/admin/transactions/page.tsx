import type { Metadata } from "next";
import { AdminTransactions } from "@/components/admin/admin-transactions";

export const metadata: Metadata = { title: "Manage Transactions" };

export default function AdminTransactionsPage() {
  return <AdminTransactions />;
}
