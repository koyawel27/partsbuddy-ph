import { NotificationBell } from "@/components/NotificationBell";

type Props = {
  className?: string;
  /** `onPetrol` is for the petrol header bars: a plain white bell with a white count. */
  tone?: "default" | "onPetrol";
};

/**
 * The Rider bell. Rider and Owner share one implementation (`NotificationBell`) so the two
 * can't drift apart; this wrapper only names the audience.
 */
export function CustomerNotificationButton({ className, tone = "default" }: Props) {
  return <NotificationBell audience="customer" className={className} tone={tone} />;
}
