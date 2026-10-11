import type { NotificationRow } from "@/hooks/useNotifications";

export type NotificationGroup = {
  key: "unread" | "recent" | "earlier";
  label: string;
  items: NotificationRow[];
};

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Groups notifications using only the facts the data carries: read state and age.
 * Unread items come first whatever their age; read items split into the last seven days and
 * older. Empty groups are omitted, and order within a group is the order given (newest first).
 */
export function groupNotifications(
  items: NotificationRow[],
  now: number = Date.now(),
): NotificationGroup[] {
  const unread: NotificationRow[] = [];
  const recent: NotificationRow[] = [];
  const earlier: NotificationRow[] = [];

  for (const n of items) {
    if (!n.is_read) unread.push(n);
    else if (now - new Date(n.created_at).getTime() < WEEK_MS) recent.push(n);
    else earlier.push(n);
  }

  const groups: NotificationGroup[] = [
    { key: "unread", label: "Unread", items: unread },
    { key: "recent", label: "Recent", items: recent },
    { key: "earlier", label: "Earlier", items: earlier },
  ];

  return groups.filter((g) => g.items.length > 0);
}
