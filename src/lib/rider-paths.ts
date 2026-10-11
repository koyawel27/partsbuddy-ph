/**
 * Part and Shop detail are drill-down screens: the tab bar is hidden and the contact bar takes
 * its place. The layout, the tab bar and the toast offsets all read this one definition.
 */
export function isRiderDetailPath(pathname: string) {
  return pathname.startsWith("/customer/parts/") || pathname.startsWith("/customer/shops/");
}
