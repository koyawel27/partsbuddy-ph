import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function PlanCard({
  name,
  price,
  features,
  highlight,
  current,
  footer,
}: {
  name: string;
  price: string;
  features: string[];
  highlight?: boolean;
  current?: boolean;
  footer?: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        "flex flex-col p-4",
        highlight && "border-primary shadow-md",
      )}
    >
      <div
        className={cn(
          "mb-3 rounded-lg px-3 py-2 text-center",
          highlight ? "bg-primary text-primary-foreground" : "bg-secondary",
        )}
      >
        <p className="text-sm font-bold">{name}</p>
        <p className="text-lg font-bold tabular-nums">{price}</p>
      </div>
      <ul className="flex-1 space-y-2 text-[13px] leading-relaxed">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-1.5">
            <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-success" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {current && (
        <p className="mt-3 rounded-full bg-primary-soft px-3 py-1.5 text-center text-xs font-bold text-primary">
          Current plan
        </p>
      )}
      {footer && <div className="mt-3">{footer}</div>}
    </Card>
  );
}