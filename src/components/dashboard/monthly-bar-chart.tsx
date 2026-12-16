"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface MonthlyBarChartProps {
  data: { label: string; value: number }[];
  /** Fill colour of the bars (hex). */
  color?: string;
  emptyLabel?: string;
  /** Format numbers on the Y axis (defaults to compact "50k"). */
  compactAxis?: boolean;
}

/** Reusable vertical bar chart for monthly revenue / bookings. */
export function MonthlyBarChart({
  data,
  color = "#b36a1b",
  emptyLabel = "No data recorded yet.",
  compactAxis = true,
}: MonthlyBarChartProps) {
  if (data.length === 0 || data.every((item) => item.value === 0)) {
    return <p className="py-12 text-center text-sm text-muted-foreground">{emptyLabel}</p>;
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e6ded2" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis
            tickLine={false}
            axisLine={false}
            fontSize={11}
            width={56}
            allowDecimals={false}
            tickFormatter={(value) =>
              compactAxis ? `${Math.round(Number(value) / 1000)}k` : String(value)
            }
          />
          <Tooltip cursor={{ fill: "rgba(179, 106, 27, 0.06)" }} />
          <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
