import type { Metadata } from "next";
import { ManagerEvents } from "@/components/manager/manager-events";

export const metadata: Metadata = { title: "Confirmed Events" };

export default function ManagerEventsPage() {
  return <ManagerEvents />;
}
