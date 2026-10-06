import { cn } from "@/lib/utils";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  // Visible on both the background and white surfaces; pulses only when motion is allowed.
  return (
    <div
      className={cn("motion-safe:animate-pulse rounded-control bg-foreground/[0.07]", className)}
      {...props}
    />
  );
}

export { Skeleton };
