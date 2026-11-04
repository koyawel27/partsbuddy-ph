import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Action hierarchy (docs/DESIGN_SYSTEM.md): solid petrol for the primary action,
 * soft petrol for secondary actions, a text link for tertiary ones. Buttons never
 * carry an outline. Height and radius come from the density tokens, so buttons are
 * touch-sized unless an Owner desktop surface opts into compact density.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-field text-sm font-semibold cursor-pointer transition-[background-color,color,box-shadow,transform] duration-(--duration-quick) ease-standard motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60 disabled:cursor-not-allowed aria-disabled:pointer-events-none aria-disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary: "bg-primary-soft text-primary hover:bg-primary-soft-hover",
        /**
         * @deprecated Outlined buttons are retired. Renders as `secondary` until each
         * screen migrates to `secondary` or `subtle`.
         */
        outline: "bg-primary-soft text-primary hover:bg-primary-soft-hover",
        /**
         * Secondary action that sits directly on the page canvas, where the soft fill would
         * disappear (docs/DESIGN_SYSTEM.md §16h). Inside cards and panels use `secondary`.
         */
        surface: "bg-card text-primary shadow-rest hover:bg-hover hover:shadow-raised",
        /** Neutral tonal action, e.g. Cancel next to a primary action. */
        subtle: "bg-secondary text-secondary-foreground hover:bg-secondary-hover",
        ghost: "text-foreground hover:bg-surface-muted",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        destructiveGhost: "text-destructive hover:bg-destructive-soft",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-(--control-height) px-4",
        sm: "h-(--control-height-sm) px-3 text-[13px]",
        xs: "h-(--control-height-xs) px-2.5 text-xs",
        lg: "h-(--control-height-lg) px-6 text-[15px]",
        icon: "h-(--control-height) w-(--control-height)",
        iconSm: "h-(--control-height-xs) w-(--control-height-xs)",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
