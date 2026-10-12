import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Grouping for related form fields: a heading plus spacing, with no card around the fields.
 * Purely presentational.
 *
 * On phones the heading sits above its fields. From `md` (tablets) it moves into its own
 * column, so the fields use a readable width instead of stretching a phone layout. Sections
 * are divided by one hairline, which is a real section boundary.
 *
 * `panel` is for the Owner desktop workspace (1024px and up): the section becomes a white panel
 * on the neutral ground, with its heading above the fields instead of in a side column. Below
 * `lg` a panel section renders exactly as it did.
 *
 * The optional icon is a plain petrol glyph, never a tinted square.
 */
export function FormSection({
  title,
  description,
  icon,
  action,
  children,
  className,
  id,
  panel = false,
}: {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  panel?: boolean;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-20 not-first:border-t not-first:border-border not-first:pt-6 md:grid md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] md:gap-x-8",
        panel &&
          "lg:block lg:rounded-card lg:bg-card lg:p-6 lg:shadow-rest lg:not-first:border-t-0 lg:not-first:pt-6",
        className,
      )}
    >
      <div className="min-w-0">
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
            <h2 className="min-w-0 text-[16px] font-title leading-snug text-foreground">{title}</h2>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
        {description && (
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>

      <div className={cn("mt-4 min-w-0 space-y-4 md:mt-0", panel && "lg:mt-5")}>{children}</div>
    </section>
  );
}
