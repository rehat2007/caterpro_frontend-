import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  icon: LucideIcon;
  hint?: string;
  /** Tailwind classes for the small icon tile, e.g. "bg-accent text-saffron". */
  iconClassName?: string;
  className?: string;
}

/** Compact KPI card used across all three dashboards. */
export function StatCard({
  title,
  value,
  icon: Icon,
  hint,
  iconClassName = "bg-accent text-saffron",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("gap-0 py-0 shadow-none", className)}>
      <CardContent className="flex items-start justify-between gap-3 px-4 py-4">
        <div className="min-w-0">
          <p className="text-[12.5px] font-medium text-muted-foreground">{title}</p>
          <p className="mt-1.5 truncate font-heading text-[1.6rem] leading-none font-semibold tracking-tight tabular-nums">
            {value}
          </p>
          {hint ? <p className="mt-2 text-[12px] leading-snug text-muted-foreground">{hint}</p> : null}
        </div>
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-md",
            iconClassName
          )}
        >
          <Icon className="size-4" />
        </span>
      </CardContent>
    </Card>
  );
}
