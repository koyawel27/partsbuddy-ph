import type { ComponentProps } from "react";
import { chipClass } from "@/lib/chip";

/** A toggle chip. For navigation chips, apply `chipClass` to a link instead. */
export function Chip({
  selected = false,
  className,
  ...props
}: ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={chipClass(selected, className)}
      {...props}
    />
  );
}
