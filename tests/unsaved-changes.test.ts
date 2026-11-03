// Run with `bun test tests/unsaved-changes.test.ts`.
import { describe, expect, test } from "bun:test";

import { shouldBlockNavigation } from "../src/lib/unsaved-changes";

const base = {
  dirty: true,
  bypass: false,
  currentPathname: "/parts/p1",
  nextPathname: "/inventory",
};

describe("shouldBlockNavigation", () => {
  test("blocks leaving a dirty form", () => {
    expect(shouldBlockNavigation(base)).toBe(true);
  });

  test("never blocks a clean form", () => {
    expect(shouldBlockNavigation({ ...base, dirty: false })).toBe(false);
  });

  test("lets the form's own post-save redirect through", () => {
    expect(shouldBlockNavigation({ ...base, bypass: true })).toBe(false);
  });

  test("ignores search or hash changes on the same page", () => {
    expect(shouldBlockNavigation({ ...base, nextPathname: "/parts/p1" })).toBe(false);
  });

  test("blocks Back to a different page", () => {
    expect(
      shouldBlockNavigation({ ...base, currentPathname: "/shop", nextPathname: "/dashboard" }),
    ).toBe(true);
  });
});
