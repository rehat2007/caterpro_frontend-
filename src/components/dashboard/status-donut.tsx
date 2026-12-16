"use client";

import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { BOOKING_STATUS_LABELS } from "@/lib/constants";
import type { BookingStatus } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  pending: "#b36a1b",
  confirmed: "#2563eb",
  preparing: "#4f46e5",
  in_progress: "#c2410c",
  completed: "#15803d",
  rejected: "#b91c1c",
  cancelled: "#78716c",
};

interface StatusDonutProps {
  data: { status: string; count: number }[];
  emptyLabel?: string;
}

/** Booking-status distribution donut with a centre total and colour legend (Recharts). */
export function StatusDonut({ data, emptyLabel = "No booking data yet." }: StatusDonutProps) {
  const visible = data.filter((item) => item.count > 0);

  if (visible.length === 0) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  const total = visible.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={visible}
              dataKey="count"
              nameKey="status"
              innerRadius={50}
              outerRadius={74}
              paddingAngle={2}
              cornerRadius={4}
              stroke="none"
            >
              {visible.map((item) => (
                <Cell key={item.status} fill={STATUS_COLORS[item.status] ?? "#a8a29e"} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Centre label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-2xl leading-none font-semibold tracking-tight">{total}</span>
          <span className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Total
          </span>
        </div>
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
