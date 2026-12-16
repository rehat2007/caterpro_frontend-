"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Calendar, dateFnsLocalizer, type View } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { enUS } from "date-fns/locale";
import "react-big-calendar/lib/css/react-big-calendar.css";
import { CalendarDays, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { BookingDetailsDialog } from "@/components/manager/booking-details-dialog";
import { apiGet } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

/** date-fns powered localizer for react-big-calendar (no moment.js needed). */
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: (date: Date) => startOfWeek(date, { weekStartsOn: 0 }),
  getDay,
  locales: { "en-US": enUS },
});

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  resource: Booking;
}

/** Colours per event status (matches the status badge palette). */
const STATUS_COLORS: Record<string, string> = {
  confirmed: "#0284c7",
  preparing: "#4f46e5",
  in_progress: "#ea580c",
  completed: "#059669",
};

const LEGEND: { status: BookingStatus; label: string }[] = [
  { status: "confirmed", label: "Confirmed" },
  { status: "preparing", label: "Preparing" },
  { status: "in_progress", label: "In Progress" },
  { status: "completed", label: "Completed" },
];

/**
 * Manager Event Calendar: every confirmed event plotted on its event date,
 * colour-coded by status. Clicking an event opens the full booking details.
 */
export function ManagerCalendar() {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const eventsQuery = useQuery({
    queryKey: ["manager-events", "calendar"],
    queryFn: () => apiGet<Booking[]>("/manager/events?scope=all").then((res) => res.data),
  });

  const events: CalendarEvent[] = useMemo(
    () =>
      (eventsQuery.data ?? []).map((booking) => {
        const date = new Date(booking.eventDate);
        return {
          id: booking._id,
          title: `${booking.bookingCode} · ${booking.customerSnapshot?.name ?? "Customer"} — ${booking.packageSnapshot.name}`,
          start: date,
          end: date,
          allDay: true,
          resource: booking,
        };
      }),
    [eventsQuery.data]
  );

  return (
    <div>
      <PageHeader
        title="Event Calendar"
        description="See all your confirmed events at a glance. Click any event to view its full details."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard/manager/events">
              <List /> Events List
            </Link>
          </Button>
        }
      />

      {/* Legend */}
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <span className="flex items-center gap-1.5 font-medium text-muted-foreground">
          <CalendarDays className="size-4" /> Status colours:
        </span>
        {LEGEND.map((item) => (
          <span key={item.status} className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[item.status] }} />
            {item.label}
          </span>
        ))}
      </div>

      <Card className="gap-0 py-0">
        <CardContent className="p-4 sm:p-5">
          {eventsQuery.isPending ? (
            <Skeleton className="h-[680px] w-full rounded-xl" />
          ) : eventsQuery.isError ? (
            <ErrorState title="Couldn't load your calendar" onRetry={() => eventsQuery.refetch()} />
          ) : (
            <div className="caterpro-calendar">
              <Calendar<CalendarEvent>
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                allDayAccessor="allDay"
                defaultView={"month" as View}
                views={["month", "week", "agenda"]}
                popup
                style={{ height: 680 }}
                onSelectEvent={(event) => setSelectedBooking(event.resource)}
                eventPropGetter={(event) => {
                  const color = STATUS_COLORS[event.resource.status] ?? "#e08a1e";
                  return {
                    style: {
                      backgroundColor: color,
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: 500,
                      padding: "1px 6px",
                    },
                  };
                }}
                messages={{
                  next: "Next",
                  previous: "Previous",
                  today: "Today",
                  month: "Month",
                  week: "Week",
                  agenda: "Agenda",
                  noEventsInRange: "No confirmed events in this period. Accepted booking requests will appear here.",
                  showMore: (total) => `+${total} more`,
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Event details dialog */}
      <BookingDetailsDialog
        booking={selectedBooking}
        open={Boolean(selectedBooking)}
        onOpenChange={(open) => !open && setSelectedBooking(null)}
      />
    </div>
  );
}
