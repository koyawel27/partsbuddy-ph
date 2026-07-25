import { Link } from "@tanstack/react-router";
import { CATEGORIES } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function CategoryChips({ active }: { active?: string }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max gap-2">
        {CATEGORIES.map((c) => {
          const isActive = active === c.value;
          return (
            <Link
              key={c.value}
              to="/customer/search"
              search={{ q: "", category: c.value, view: "list" }}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary",
              )}
            >
              {c.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
