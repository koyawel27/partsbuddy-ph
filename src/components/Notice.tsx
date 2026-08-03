import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type NoticeTone = "info" | "success" | "warning" | "error";

const TONES: Record<NoticeTone, { wrap: string; icon: string; Icon: typeof Info }> = {
  info: { wrap: "border-border bg-primary-soft", icon: "text-primary", Icon: Info },
  success: { wrap: "border-success/30 bg-success-soft", icon: "text-success", Icon: CheckCircle2 },
  warning: { wrap: "border-warning/30 bg-warning-soft", icon: "text-warning", Icon: AlertTriangle },
  error: { wrap: "border-destructive/30 bg-destructive-soft", icon: "text-destructive", Icon: XCircle },
};

/**
 * Standardised inline feedback surface. Always pairs an icon with a text title
 * so status is never communicated through colour alone.
 */
export function Notice({
  tone = "info",
  title,
  description,
  action,
  className,
}: {
  tone?: NoticeTone;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const t = TONES[tone];
  const Icon = t.Icon;
  return (
    <div className={cn("rounded-2xl border p-3.5", t.wrap, className)}>
      <div className="flex items-start gap-3">
        <Icon className={cn("mt-0.5 h-4.5 w-4.5 shrink-0", t.icon)} aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold leading-snug text-foreground">{title}</p>
          {description && (
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
          )}
          {action && <div className="mt-3 flex flex-wrap gap-2">{action}</div>}
        </div>
      </div>
    </div>
  );
}