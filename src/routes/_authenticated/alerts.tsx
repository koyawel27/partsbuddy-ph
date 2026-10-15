import { createFileRoute, redirect } from "@tanstack/react-router";

// "/alerts" is an old address. Owner alerts are the Notifications page, and a Rider has no alerts
// page, so the route only forwards. It stays so old bookmarks and links keep working.
export const Route = createFileRoute("/_authenticated/alerts")({
  beforeLoad: ({ context }) => {
    if (context.role !== "shop_owner") throw redirect({ to: "/customer" });
    throw redirect({ to: "/notifications" });
  },
});
