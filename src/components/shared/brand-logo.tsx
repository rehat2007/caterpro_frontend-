import Link from "next/link";
import { ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  /** Where the logo links to. Pass `null` to render it without a link. */
  href?: string | null;
  /** `dark` = for light backgrounds, `light` = for dark backgrounds (e.g. footer). */
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZES = {
  sm: { box: "size-7 rounded-md", icon: "size-4", text: "text-[1.05rem]" },
  md: { box: "size-9 rounded-lg", icon: "size-[18px]", text: "text-[1.35rem]" },
  lg: { box: "size-11 rounded-lg", icon: "size-5", text: "text-[1.9rem]" },
} as const;

/** CaterPro brand mark: saffron tile with chef hat + Fraunces wordmark. */
export function BrandLogo({
  href = "/",
  variant = "dark",
  size = "md",
  className,
}: BrandLogoProps) {
  const s = SIZES[size];

  const content = (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center bg-saffron text-espresso",
          s.box
        )}
      >
        <ChefHat className={s.icon} strokeWidth={2.1} />
      </span>
      <span
        className={cn(
          "font-heading font-semibold tracking-[-0.02em]",
          s.text,
          variant === "light" ? "text-cream" : "text-espresso"
        )}
      >
        CaterPro
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="CaterPro home" className="inline-flex">
      {content}
    </Link>
  );
}
