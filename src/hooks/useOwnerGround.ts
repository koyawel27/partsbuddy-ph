import { useLayoutEffect } from "react";

/**
 * The Owner app sits on a white ground (src/styles.css, `owner-ground`). The class goes on
 * <html>, so portalled menus, dialogs and the overscroll area match the page, and it is removed
 * again when the Owner screen unmounts.
 */
export function useOwnerGround() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("owner-ground");
    return () => root.classList.remove("owner-ground");
  }, []);
}
