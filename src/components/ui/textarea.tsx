import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground shadow-[0_1px_2px_rgb(31_26_23/0.03)] transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/75 focus-visible:border-foreground/35 focus-visible:ring-2 focus-visible:ring-foreground/10 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/15 dark:bg-input/30 dark:disabled:bg-input/60",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
