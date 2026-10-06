import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type StatusTone = "ok" | "warn" | "bad" | "neutral";

const TONE: Record<StatusTone, string> = {
  ok: "text-success",
  warn: "text-warning",
  bad: "text-destructive",
  neutral: "text-muted-foreground",
};

/**
 * Status as a dot plus a word (docs/DESIGN_SYSTEM.md "Status"). The word carries the
 * meaning, so state is never communicated by colour alone.
 */
export function StatusText({
  tone,
  children,
  className,
}: {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[12px] font-semibold",
        TONE[tone],
        className,
      )}
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}
