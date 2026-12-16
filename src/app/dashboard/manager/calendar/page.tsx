import type { Metadata } from "next";
import { ManagerCalendar } from "@/components/manager/manager-calendar";

export const metadata: Metadata = { title: "Event Calendar" };

export default function ManagerCalendarPage() {
  return <ManagerCalendar />;
}
