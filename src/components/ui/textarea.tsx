import * as React from "react";

import { cn } from "@/lib/utils";

/** Same boundary, focus and 16px text rules as Input. */
const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[88px] w-full rounded-field border border-input bg-card px-3.5 py-2.5 text-foreground transition-[border-color,box-shadow] duration-(--duration-quick) placeholder:text-foreground-tertiary focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15 disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-muted-foreground disabled:opacity-100",
          className,
          "text-field leading-relaxed",
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
