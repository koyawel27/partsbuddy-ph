import { NotificationBell } from "@/components/NotificationBell";

type Props = {
  className?: string;
  /** `onDark` is for Primary Black bands: a plain white bell with a white count. */
  tone?: "default" | "onDark" | "plain";
};

/**
 * The Customer bell. Customer and Owner share one implementation (`NotificationBell`) so the two
 * can't drift apart; this wrapper only names the audience.
 */
export function CustomerNotificationButton({ className, tone = "default" }: Props) {
  return <NotificationBell audience="customer" className={className} tone={tone} />;
}
