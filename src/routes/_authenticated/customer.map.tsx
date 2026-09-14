import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/customer/map")({
  beforeLoad: () => {
    throw redirect({
      to: "/customer/search",
      search: { q: "", view: "map", radius: 50, sort: "nearest" },
      replace: true,
    });
  },
});
