import type { Metadata } from "next";
import { ManagerPackages } from "@/components/manager/manager-packages";

export const metadata: Metadata = { title: "My Packages" };

export default function ManagerPackagesPage() {
  return <ManagerPackages />;
}
