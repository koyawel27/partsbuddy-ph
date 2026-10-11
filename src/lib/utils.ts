import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge only knows Tailwind's default theme. Register the design-system
 * tokens defined in src/styles.css so conflicting classes resolve correctly; for
 * example `text-field` is a font size, not a text colour, and `rounded-card`
 * conflicts with `rounded-xl`.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "title",
        "title-dense",
        "price-lg",
        "price",
        "name",
        "name-dense",
        "body",
        "meta",
        "meta-dense",
        "label",
        "field",
      ],
      radius: ["tag", "control", "touch", "card", "sheet", "field"],
      shadow: ["rest", "raised", "sheet", "bar", "side", "topbar", "card", "overlay"],
      "font-weight": ["title"],
      ease: ["standard"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
