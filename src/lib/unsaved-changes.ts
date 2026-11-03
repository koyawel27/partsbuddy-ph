/**
 * Whether leaving a form should ask first. Kept free of React and the router so it can be tested on
 * its own (`tests/unsaved-changes.test.ts`).
 *
 * - `dirty`: the form differs from what was last loaded or saved.
 * - `bypass`: set by the form for a navigation it starts itself after a successful save, so the
 *   save's own redirect is never blocked.
 * - A change of search params or hash on the same page is not leaving it.
 */
export function shouldBlockNavigation({
  dirty,
  bypass,
  currentPathname,
  nextPathname,
}: {
  dirty: boolean;
  bypass: boolean;
  currentPathname: string;
  nextPathname: string;
}) {
  if (!dirty || bypass) {
    return false;
  }

  return currentPathname !== nextPathname;
}
