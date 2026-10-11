export type OperatingHours = Record<
  string,
  {
    closed: boolean;
    open: string;
    close: string;
  }
>;

/** "19:00" -> "7:00 PM". Falls back to the raw value if it is not HH:MM. */
export function formatClockTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hour = Number(match[1]);
  const minutes = match[2];
  const suffix = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 === 0 ? 12 : hour % 12}:${minutes} ${suffix}`;
}

/**
 * Whether a shop is open right now, by the viewer's device clock. The rule is the one the shop
 * page has always used (open through the closing minute); `closesAt` is the same closing time,
 * formatted for display.
 */
export function computeOpenStatus(hours: OperatingHours | null | undefined) {
  if (!hours) {
    return null;
  }

  const now = new Date();

  const dayKey = (["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const)[now.getDay()];

  const today = hours[dayKey];

  if (!today || today.closed) {
    return {
      isOpen: false,
      closesAt: null,
    };
  }

  const [openHour, openMinute] = today.open.split(":").map(Number);

  const [closeHour, closeMinute] = today.close.split(":").map(Number);

  const current = now.getHours() * 60 + now.getMinutes();

  const isOpen = current >= openHour * 60 + openMinute && current <= closeHour * 60 + closeMinute;

  return {
    isOpen,
    closesAt: isOpen ? formatClockTime(today.close) : null,
  };
}
