import { useCallback, useRef } from "react";
import { useBlocker } from "@tanstack/react-router";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { shouldBlockNavigation } from "@/lib/unsaved-changes";

/**
 * Asks before leaving a form with unsaved changes. In-app navigation (links, the tab bar, the
 * sidebar, Back and Cancel) opens a dialog with "Keep editing" and "Discard changes"; a refresh or
 * closing the tab gets the browser's own prompt.
 *
 * Returns `allowNextNavigation`, for the form to call right before it navigates away after a
 * successful save, so that redirect is never blocked.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
  // Refs, so the router reads the latest state when a navigation starts rather than the state at
  // the render the blocker was registered in.
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const bypassRef = useRef(false);

  const blocker = useBlocker({
    shouldBlockFn: ({ current, next }) =>
      shouldBlockNavigation({
        dirty: dirtyRef.current,
        bypass: bypassRef.current,
        currentPathname: current.pathname,
        nextPathname: next.pathname,
      }),
    enableBeforeUnload: () => dirtyRef.current && !bypassRef.current,
    withResolver: true,
  });

  const allowNextNavigation = useCallback(() => {
    bypassRef.current = true;
  }, []);

  const dialog = (
    <AlertDialog
      open={blocker.status === "blocked"}
      onOpenChange={(open) => {
        if (!open && blocker.status === "blocked") {
          blocker.reset();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>

          <AlertDialogDescription>
            You have changes that haven't been saved. If you leave now, they will be lost.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => blocker.reset?.()}>Keep editing</AlertDialogCancel>

          <AlertDialogAction variant="destructive" onClick={() => blocker.proceed?.()}>
            Discard changes
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { dialog, allowNextNavigation };
}
