import { Link } from "@tanstack/react-router";
import { CATEGORIES } from "@/lib/validation";
import { cn } from "@/lib/utils";

export function CategoryChips({ active }: { active?: string }) {
  return (
    <div className="relative">
      <div className="-mx-4 overflow-x-auto overscroll-x-contain scroll-smooth px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max gap-2 pr-8">
        {CATEGORIES.map((c) => {
          const isActive = active === c.value;
          return (
            <Link
              key={c.value}
              to="/customer/search"
              search={{ q: "", category: c.value, view: "list" }}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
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
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-[-1rem] w-10 bg-gradient-to-l from-background to-transparent"
      />
    </div>
  );
}
