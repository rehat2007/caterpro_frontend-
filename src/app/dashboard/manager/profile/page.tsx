import type { Metadata } from "next";
import { ManagerProfile } from "@/components/manager/manager-profile";

export const metadata: Metadata = { title: "Business Profile" };

export default function ManagerProfilePage() {
  return <ManagerProfile />;
}
