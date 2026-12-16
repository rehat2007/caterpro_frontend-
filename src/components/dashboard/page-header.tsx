interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
}

/** Consistent page heading used at the top of every dashboard page. */
export function PageHeader({ title, description, action, eyebrow }: PageHeaderProps) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-paprika uppercase">
            <span className="h-px w-5 bg-paprika/60" aria-hidden="true" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <span
          aria-hidden="true"
          className="mt-3 block h-1 w-10 rounded-full bg-gradient-to-r from-saffron to-paprika"
        />
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}
