import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PlanCard({
  name,
  price,
  priceSuffix,
  description,
  features,
  highlight,
  current,
  label,
  footer,
  className,
}: {
  name: string;
  price: string;
  priceSuffix?: string;
  description?: string;
  features: string[];
  highlight?: boolean;
  current?: boolean;
  label?: string;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "relative flex h-full flex-col overflow-hidden p-5 sm:p-6",
        highlight && "border-primary shadow-md",
        current && !highlight && "border-primary/40",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-lg font-bold tracking-tight text-foreground">{name}</p>

          {description && (
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {current && (
            <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">
              Current plan
            </span>
          )}

          {label && (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[10px] font-semibold",
                highlight
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground",
              )}
            >
              {label}
            </span>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-end gap-1">
        <span className="text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          {price}
        </span>

        {priceSuffix && (
          <span className="pb-1 text-xs font-medium text-muted-foreground">{priceSuffix}</span>
        )}
      </div>

      <div className="my-5 border-t border-border" />

      <ul className="flex-1 space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-success-soft">
              <Check className="h-3 w-3 text-success" />
            </span>

            <span className="text-foreground">{feature}</span>
          </li>
        ))}
      </ul>

      {footer && <div className="mt-6">{footer}</div>}
    </Card>
  );
}
