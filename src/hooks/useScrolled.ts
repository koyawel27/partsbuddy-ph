import { useEffect, useState } from "react";

/**
 * True once the page has scrolled past `threshold` pixels. Sticky bars use it to cast a
 * shadow only while content is underneath them.
 */
export function useScrolled(threshold = 4) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);

  return scrolled;
}
