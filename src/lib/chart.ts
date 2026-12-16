import { format, subMonths } from "date-fns";

/**
 * Turn a sparse [{ month: "2026-12", value: 123 }] series into a dense
 * last-N-months series for charts (months without data become 0).
 */
export function buildMonthlySeries(
  rows: { month: string; value: number }[],
  months = 6
): { label: string; value: number }[] {
  const now = new Date();
  const series: { label: string; value: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const date = subMonths(now, i);
    const key = format(date, "yyyy-MM");
    const row = rows.find((item) => item.month === key);
    series.push({ label: format(date, "MMM"), value: row?.value ?? 0 });
  }

  return series;
}
