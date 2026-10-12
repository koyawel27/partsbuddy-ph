import { useLayoutEffect } from "react";

/**
 * The Owner app sits on a white ground (src/styles.css, `owner-ground`), and from 1024px on a
 * light neutral workspace ground. The class goes on <html>, so portalled menus, dialogs and the
 * overscroll area match the page, and it is removed again when the Owner screen unmounts.
 *
 * `data-density="compact"` goes there too, so portalled controls (dialog buttons, menus) match the
 * page. The compact tokens apply from 1024px on only; below that the attribute does nothing.
 */
export function useOwnerGround() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("owner-ground");
    root.dataset.density = "compact";

    return () => {
      root.classList.remove("owner-ground");
      delete root.dataset.density;
    };
  }, []);
}
