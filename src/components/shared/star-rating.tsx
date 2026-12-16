import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  /** Show the numeric value next to the stars (e.g. "4.5"). */
  showValue?: boolean;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}

/** Read-only 5-star rating display (supports half stars visually via fill %). */
export function StarRating({
  value,
  showValue = false,
  count,
  size = "sm",
  className,
}: StarRatingProps) {
  const starSize = size === "sm" ? "size-3.5" : "size-4";
  const rounded = Math.round(value * 2) / 2;

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rounded >= star;
          const half = !filled && rounded >= star - 0.5;
          return (
            <span key={star} className="relative inline-flex">
              <Star className={cn(starSize, "text-stone-300")} />
              {(filled || half) && (
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: half ? "50%" : "100%" }}
                >
                  <Star className={cn(starSize, "fill-saffron text-saffron")} />
                </span>
              )}
            </span>
          );
        })}
      </span>
      {showValue ? (
        <span className="text-xs font-medium text-foreground">
          {value.toFixed(1)}
          {typeof count === "number" ? (
            <span className="font-normal text-muted-foreground"> ({count})</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
