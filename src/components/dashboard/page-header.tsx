interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
}

/**
 * Dashboard page letterhead: title block on the left, actions on the right,
 * separated from the content by a hairline rule. Consistent across all roles.
 */
export function PageHeader({ title, description, action, eyebrow }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-border pb-5">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-heading text-[1.65rem] leading-tight font-semibold tracking-tight sm:text-[1.9rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}
