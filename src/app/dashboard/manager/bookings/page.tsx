import type { Metadata } from "next";
import { ManagerBookings } from "@/components/manager/manager-bookings";

export const metadata: Metadata = { title: "Booking Requests" };

export default function ManagerBookingsPage() {
  return <ManagerBookings />;
}
