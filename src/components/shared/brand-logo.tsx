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
  sm: { box: "size-8 rounded-lg", icon: "size-4", text: "text-lg" },
  md: { box: "size-10 rounded-xl", icon: "size-5", text: "text-2xl" },
  lg: { box: "size-12 rounded-2xl", icon: "size-6", text: "text-3xl" },
} as const;

/** CaterPro brand mark: saffron chef-hat badge + Fraunces wordmark. */
export function BrandLogo({
  href = "/",
  variant = "dark",
  size = "md",
  className,
}: BrandLogoProps) {
  const s = SIZES[size];

  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center bg-saffron text-espresso shadow-sm",
          s.box
        )}
      >
        <ChefHat className={s.icon} strokeWidth={2.2} />
      </span>
      <span
        className={cn(
          "font-heading font-semibold tracking-tight",
          s.text,
          variant === "light" ? "text-cream" : "text-espresso"
        )}
      >
        Cater<span className={variant === "light" ? "text-saffron" : "text-paprika"}>Pro</span>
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
