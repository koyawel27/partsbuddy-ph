import { cn } from "@/lib/utils";

/** A visible keyboard-shortcut hint, e.g. <KeyHint keys={["↑", "↓"]} label="Move" />. */
export function KeyHint({
  keys,
  label,
  className,
}: {
  keys: string[];
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs text-muted-foreground", className)}>
      {keys.map((k) => (
        <kbd
          key={k}
          className="min-w-5 rounded-[5px] bg-card px-1.5 shadow-rest py-0.5 text-center font-sans text-[11px] font-semibold leading-none text-foreground"
        >
          {k}
        </kbd>
      ))}
      <span className="ml-0.5">{label}</span>
    </span>
  );
}
