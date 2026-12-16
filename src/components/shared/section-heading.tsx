import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

/** Section header: quiet kicker, serif title, optional single-line description. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "max-w-2xl",
        centered ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow ? (
        <p className="text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
          {eyebrow}
        </p>
      ) : null}
      <h2 className={cn("text-[1.75rem] leading-tight font-semibold tracking-tight text-balance sm:text-[2.1rem]", eyebrow && "mt-2.5")}>
        {title}
      </h2>
      {description ? (
        <p className={cn("mt-3 text-[15px] leading-relaxed text-muted-foreground", centered && "mx-auto max-w-xl")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
