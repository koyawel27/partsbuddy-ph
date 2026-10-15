import { useLayoutEffect, useRef, type RefObject } from "react";

type Options = {
  /** Pixels the element rises while it fades in. 0 is a plain fade. */
  distance?: number;
  /** Milliseconds. Keep it at or under about 180 so a change never feels delayed. */
  duration?: number;
  /** Start from this opacity rather than 0, so a list that is already on screen only dips. */
  from?: number;
  /** Skip the first run (a list that is already there on mount does not need to animate). */
  skipFirst?: boolean;
};

const EASE = "cubic-bezier(0.2, 0, 0, 1)";

/**
 * Plays one short fade (and a few pixels of rise) on an element when `key` changes, without
 * remounting anything: the element and its children stay exactly as they were, so queries, form
 * state, scroll position, signed photos and the map are untouched. It is a Web Animation, so it
 * leaves no class or inline style behind, and it is skipped when the user prefers reduced motion
 * (CSS rules cannot reach a Web Animation).
 *
 * Use it for content that changes in place: the page area on navigation, a filtered list.
 * Don't use it on an element that has `position: fixed` descendants while `distance` is set: a
 * transform makes them position against the element for the length of the animation.
 */
export function useEnterMotion(
  ref: RefObject<HTMLElement | null>,
  key: string | number,
  { distance = 0, duration = 160, from = 0, skipFirst = false }: Options = {},
) {
  const first = useRef(true);

  useLayoutEffect(() => {
    const element = ref.current;
    const isFirst = first.current;
    first.current = false;

    if (!element || (isFirst && skipFirst)) return;
    if (typeof element.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = element.animate(
      [
        { opacity: from, transform: distance ? `translateY(${distance}px)` : "none" },
        { opacity: 1, transform: "none" },
      ],
      { duration, easing: EASE },
    );

    return () => animation.cancel();
    // `ref` is stable; the motion belongs to `key` only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
