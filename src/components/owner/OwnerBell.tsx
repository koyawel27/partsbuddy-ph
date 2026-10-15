import { NotificationBell } from "@/components/NotificationBell";

/**
 * The Owner's notification bell. It opens the same panel as the Rider bell (a bottom sheet on
 * phones, a popover from 768px up), with rows that lead to Owner destinations, and "See all
 * notifications" opens the Notifications page.
 */
export function OwnerBell({
  tone = "default",
  className,
}: {
  /** `onPetrol` is for the petrol identity band on Today: a plain white bell. */
  tone?: "default" | "onPetrol";
  className?: string;
}) {
  return <NotificationBell audience="shop_owner" className={className} tone={tone} />;
}
