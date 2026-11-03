import { NotificationBell } from "@/components/NotificationBell";

/**
 * The Owner's notification bell. It opens the same panel as the Customer bell (a bottom sheet on
 * phones, a popover from 768px up), with rows that lead to Owner destinations, and "See all
 * notifications" opens the Notifications page.
 */
export function OwnerBell({
  tone = "default",
  className,
}: {
  /** `onDark` is for the Primary Black identity band on Today: a plain white bell. */
  tone?: "default" | "onDark";
  className?: string;
}) {
  return <NotificationBell audience="shop_owner" className={className} tone={tone} />;
}
