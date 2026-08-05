import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Grouping surface for related form fields. Purely presentational.
 */
export function FormSection({
  title,
  description,
  icon,
  action,
  children,
  className,
  id,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 rounded-2xl border border-border bg-card p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          {icon && (
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold leading-snug text-foreground">{title}</h2>
            {description && (
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
