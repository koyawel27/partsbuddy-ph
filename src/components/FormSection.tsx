import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Grouping surface for related form fields. Purely presentational.
 *
 * A resting card with no outline; the optional icon is a plain petrol glyph, not a
 * tinted square. Screens move to the final "heading plus spacing" treatment when their
 * nested field boxes are removed (docs/design/IMPLEMENTATION_PLAN.md, Phase 4).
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
    <section id={id} className={cn("scroll-mt-20 rounded-card bg-card p-4 shadow-rest", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          {icon && (
            <span
              className="mt-0.5 shrink-0 text-primary [&_svg]:h-[18px] [&_svg]:w-[18px]"
              aria-hidden
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-[16px] font-title leading-snug text-foreground">{title}</h2>
            {description && (
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
