import { Search, X, Loader2 } from "lucide-react";
import { forwardRef } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  value: string;
  onChange: (v: string) => void;
  loading?: boolean;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  onFocus?: () => void;
};

/**
 * Search is an input, so it keeps the visible input edge. Mobile keyboard behaviour: the return
 * key reads "Search" and dismisses the keyboard, and there is no auto-capitalisation or
 * spell-checking of part names.
 */
export const SearchBar = forwardRef<HTMLInputElement, Props>(function SearchBar(
  {
    value,
    onChange,
    loading,
    placeholder = "Search parts, brands, or models",
    className,
    autoFocus,
    onFocus,
  },
  ref,
) {
  return (
    <div className={cn("relative", className)}>
      <Search
        aria-hidden
        className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
        autoFocus={autoFocus}
        placeholder={placeholder}
        aria-label={placeholder}
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        className={cn("h-12 pl-11", value || loading ? "pr-12" : "pr-3.5")}
      />
      {loading ? (
        <Loader2
          aria-hidden
          className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary"
        />
      ) : value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="grid h-6 w-6 place-items-center rounded-full bg-surface-muted">
            <X className="h-3.5 w-3.5" />
          </span>
        </button>
      ) : null}
    </div>
  );
});
