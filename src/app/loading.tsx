import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";

/** Route-level loading UI — shown while a page is being prepared (no blank screens). */
export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-6">
      <BrandLogo />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin text-saffron" />
        Setting the table…
      </div>
      <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div key={item} className="space-y-3 rounded-2xl border border-border bg-card p-4">
            <div className="aspect-[16/10] animate-pulse rounded-xl bg-muted" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-full animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
