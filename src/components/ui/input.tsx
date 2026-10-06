import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Inputs are the one control that keeps a visible boundary (3.7:1 on white).
 * Text is always 16px (`text-field`, applied after any override) so iOS and
 * iPadOS never zoom on focus, at touch and compact density alike.
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-(--control-height) w-full rounded-field border border-input bg-card px-3.5 py-2 text-foreground transition-[border-color,box-shadow] duration-(--duration-quick) file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-foreground-tertiary focus-visible:border-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-primary/15 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15 disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-muted-foreground disabled:opacity-100",
          className,
          "text-field",
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
