"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { BookingStatus } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "#e08a1e",
  confirmed: "#3b82f6",
  preparing: "#6366f1",
  in_progress: "#f97316",
  completed: "#16a34a",
  rejected: "#dc2626",
  cancelled: "#a8a29e",
};

interface StatusDonutProps {
  data: { status: string; count: number }[];
  emptyLabel?: string;
}

/** Booking-status distribution donut with a colour legend (Recharts). */
export function StatusDonut({ data, emptyLabel = "No booking data yet." }: StatusDonutProps) {
  const visible = data.filter((item) => item.count > 0);

  if (visible.length === 0) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="count"
              nameKey="status"
              innerRadius={46}
              outerRadius={72}
              paddingAngle={2}
              stroke="none"
            >
              {visible.map((item) => (
                <Cell key={item.status} fill={STATUS_COLORS[item.status] ?? "#a8a29e"} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="grid w-full flex-1 gap-2 text-sm">
        {visible.map((item) => (
          <li key={item.status} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[item.status] ?? "#a8a29e" }}
              />
              {BOOKING_STATUS_LABELS[item.status as BookingStatus] ?? item.status}
            </span>
            <span className="font-semibold">{item.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Colours exported for reuse in other charts. */
export const CHART_COLORS = STATUS_COLORS;
