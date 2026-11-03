import { Link } from "@tanstack/react-router";
import { CategoryIcon, type PartCategory } from "@/components/system/CategoryIcon";
import { chipClass } from "@/lib/chip";
import { cn } from "@/lib/utils";
import { CATEGORIES } from "@/lib/validation";

/**
 * Scrolling category shortcuts. Each one opens Search with that category applied. With
 * `wrapFromTablet`, the row wraps from 768px instead of scrolling, since all nine fit in two short
 * rows there.
 */
export function CategoryChips({
  active,
  wrapFromTablet = false,
}: {
  active?: string;
  wrapFromTablet?: boolean;
}) {
  return (
    <div className="relative">
      <div
        className={cn(
          "no-scrollbar -mx-4 overflow-x-auto overscroll-x-contain scroll-smooth px-4 py-1",
          wrapFromTablet && "md:overflow-visible",
        )}
      >
        <div
          className={cn(
            "flex w-max gap-2 pr-10",
            wrapFromTablet && "md:w-auto md:flex-wrap md:pr-0",
          )}
        >
          {CATEGORIES.map((c) => {
            const isActive = active === c.value;
            return (
              <Link
                key={c.value}
                to="/customer/search"
                search={{ q: "", category: c.value, view: "list", radius: 25, sort: "nearest" }}
                aria-current={isActive ? "true" : undefined}
                className={chipClass(isActive)}
              >
                <CategoryIcon category={c.value as PartCategory} className="h-[18px] w-[18px]" />
                {c.label}
              </Link>
            );
          })}
        </div>
      </div>
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 right-[-1rem] w-10 bg-gradient-to-l from-background to-transparent",
          wrapFromTablet && "md:hidden",
        )}
      />
    </div>
  );
}
