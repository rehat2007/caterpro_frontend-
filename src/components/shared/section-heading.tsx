import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

/** Consistent section header: saffron eyebrow, serif title, accent bar, muted description. */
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
        <p className="mb-3 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-paprika uppercase">
          <span className="h-px w-6 bg-paprika/60" aria-hidden="true" />
          {eyebrow}
          {centered ? <span className="h-px w-6 bg-paprika/60" aria-hidden="true" /> : null}
        </p>
      ) : null}
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      <span
        aria-hidden="true"
        className={cn(
          "mt-4 block h-1 w-14 rounded-full bg-gradient-to-r from-saffron to-paprika",
          centered && "mx-auto"
        )}
      />
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
    </div>
  );
}
