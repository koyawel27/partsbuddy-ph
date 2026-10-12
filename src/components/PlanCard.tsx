import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * A plan on the Plans page. No outline: the plan the seller is on carries a "Current plan"
 * tag, and the recommended plan sits a step higher (raised) with its own tag.
 */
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
        "relative flex h-full flex-col p-5 sm:p-6",
        highlight && "shadow-raised",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[18px] font-title tracking-tight text-foreground">{name}</p>

          {description && (
            <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {current && <Badge variant="brand">Current plan</Badge>}

          {label && <Badge variant={highlight ? "default" : "secondary"}>{label}</Badge>}
        </div>
      </div>

      <div className="mt-5 flex items-end gap-1">
        <span className="text-[32px] font-bold leading-none tracking-tight text-foreground tabular-nums">
          {price}
        </span>

        {priceSuffix && (
          <span className="pb-0.5 text-[13px] font-medium text-muted-foreground">
            {priceSuffix}
          </span>
        )}
      </div>

      <ul className="mt-5 flex-1 space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-[15px] leading-relaxed">
            <Check className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden />

            <span className="text-foreground">{feature}</span>
          </li>
        ))}
      </ul>

      {footer && <div className="mt-6">{footer}</div>}
    </Card>
  );
}
