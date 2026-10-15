import { NotificationItem, type NotificationAudience } from "@/components/NotificationItem";
import type { NotificationRow } from "@/hooks/useNotifications";
import { groupNotifications } from "@/lib/notification-groups";
import { cn } from "@/lib/utils";

/**
 * Notifications grouped by read state and age (Unread, Recent, Earlier), as flat rows. A group is a
 * small section label followed by rows: no group container, so there is never a card inside the
 * surface that holds the list (the bell panel, or the page). Rider and Owner share it.
 */
export function NotificationGroups({
  items,
  audience,
  compact = false,
  headingLevel = 2,
  headingClassName,
  className,
  onNavigate,
}: {
  items: NotificationRow[];
  audience: NotificationAudience;
  /** Panel rows clamp the body to two lines; the page shows all of it. */
  compact?: boolean;
  headingLevel?: 2 | 3;
  headingClassName?: string;
  className?: string;
  /** Called when a row sends the user to another page, so a panel can close first. */
  onNavigate?: () => void;
}) {
  const groups = groupNotifications(items);
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <div className={className}>
      {groups.map((group) => (
        <section key={group.key} aria-label={group.label}>
          <Heading
            className={cn(
              "flex items-center gap-2 px-4 pb-1 text-label text-muted-foreground",
              headingClassName,
            )}
          >
            {group.key === "unread" && (
              <span aria-hidden className="h-2 w-2 rounded-full bg-primary" />
            )}
            <span className={group.key === "unread" ? "text-primary" : undefined}>
              {group.label}
            </span>
            <span className="tabular-nums text-foreground-tertiary">{group.items.length}</span>
          </Heading>

          <div>
            {group.items.map((notification) => (
              <NotificationItem
                key={notification.id}
                n={notification}
                audience={audience}
                compact={compact}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
