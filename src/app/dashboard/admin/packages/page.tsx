import type { Metadata } from "next";
import { AdminPackages } from "@/components/admin/admin-packages";

export const metadata: Metadata = { title: "Manage Packages" };

export default function AdminPackagesPage() {
  return <AdminPackages />;
}
