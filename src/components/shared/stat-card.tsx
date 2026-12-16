import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: React.ReactNode;
  icon: LucideIcon;
  hint?: string;
  /** Tailwind classes for the icon bubble, e.g. "bg-accent text-saffron". */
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
    <Card
      className={cn(
        "group relative gap-0 overflow-hidden py-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-saffron/40 hover:shadow-warm-sm",
        className
      )}
    >
      {/* Soft decorative glow behind the icon */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-8 -right-8 size-24 rounded-full opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-50",
          iconClassName
        )}
      />
      <CardContent className="relative flex items-start justify-between gap-3 px-5 py-5">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {title}
          </p>
          <p className="mt-2.5 truncate font-heading text-[1.7rem] leading-none font-semibold tracking-tight">
            {value}
          </p>
          {hint ? <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
        </div>
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl shadow-xs ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105",
            iconClassName
          )}
        >
          <Icon className="size-5" />
        </span>
      </CardContent>
    </Card>
  );
}
